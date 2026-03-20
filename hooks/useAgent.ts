// ============================================================
// useAgent Hook — Thin wrapper around AgentService + Zustand store
// Replaces useGemini hook with clean separation of concerns
// Now includes multi-model provider support + RAG context retrieval
// ============================================================

import { useRef, useCallback } from 'react';
import { AgentService } from '../agent/AgentService';
import { useAppStore } from '../stores/useAppStore';
import { queryPRDContext, embedAndStorePRD } from '../services/pineconeService';
import type { Attachment } from '../types';
import { Role } from '../types';
import type { AgentConfig } from '../agent/types';

export function useAgent() {
  const agentRef = useRef<AgentService | null>(null);

  // Selective subscriptions for store actions used in this hook
  const setIsLoading = useAppStore((s) => s.setIsLoading);
  const setMessages = useAppStore((s) => s.setMessages);
  const appendStreamChunk = useAppStore((s) => s.appendStreamChunk);
  const setCurrentPhase = useAppStore((s) => s.setCurrentPhase);
  const setQuestionCount = useAppStore((s) => s.setQuestionCount);
  const setGeminiHistory = useAppStore((s) => s.setGeminiHistory);
  const setPrdHistory = useAppStore((s) => s.setPrdHistory);
  const setCurrentVersionIndex = useAppStore((s) => s.setCurrentVersionIndex);
  const setPrdContent = useAppStore((s) => s.setPrdContent);
  const setIsPrdOpen = useAppStore((s) => s.setIsPrdOpen);
  const saveCurrentProject = useAppStore((s) => s.saveCurrentProject);

  // Initialize agent (lazy singleton)
  const getAgent = useCallback((): AgentService => {
    if (!agentRef.current) {
      agentRef.current = new AgentService();
    }
    return agentRef.current;
  }, []);

  /**
   * Sync store state into agent (call after loadProject or provider change).
   * Also syncs the current provider selection.
   */
  const syncAgentFromStore = useCallback(() => {
    const agent = getAgent();
    const state = useAppStore.getState();

    // Sync conversation state
    agent.setHistory(state.geminiHistory);
    agent.setPhase(state.currentPhase);
    agent.setMetadata({
      questionCount: state.questionCount,
      completedSections: state.prdMetadata.completedSections,
    });

    // Sync provider selection
    const apiKey = resolveApiKey(state.selectedProviderId, state.apiKeys);
    agent.setProvider(state.selectedProviderId, state.selectedModelId, apiKey);
  }, [getAgent]);

  /**
   * Fetch RAG context from Pinecone during late discovery (Q5+), drafting, and refinement.
   * Returns an AgentConfig with ragChunks populated.
   */
  const fetchRAGContext = useCallback(
    async (text: string): Promise<AgentConfig> => {
      const state = useAppStore.getState();
      const config: AgentConfig = {};

      // Fetch RAG context during late discovery (Q5+), drafting, and refinement
      const phase = state.currentPhase;
      const questionCount = state.questionCount;
      if (phase === 'discovery' && questionCount < 5) {
        return config; // Too early for RAG — let discovery flow naturally
      }

      try {
        const result = await queryPRDContext({
          query: text,
          techStack: state.techStack || undefined,
          industry: state.projectVision?.industry,
          topK: 5,
        });

        if (result.chunks.length > 0) {
          config.ragChunks = result.chunks;
          console.log(`[useAgent] Injecting ${result.chunks.length} RAG chunks into context`);
        }
      } catch (error) {
        // Non-fatal — continue without RAG context
        console.warn('[useAgent] RAG context fetch failed, continuing without:', error);
      }

      // Also include tech stack info if available
      if (state.techStack) {
        config.techStack = {
          frontend: state.techStack.frontend,
          backend: state.techStack.backend,
        };
      }

      return config;
    },
    []
  );

  // Send message with streaming
  const sendMessage = useCallback(
    async (text: string, attachments: Attachment[]) => {
      const agent = getAgent();
      const state = useAppStore.getState();

      // Set loading
      setIsLoading(true);

      // Resolve current provider selection from store (picks up mid-session changes)
      const apiKey = resolveApiKey(state.selectedProviderId, state.apiKeys);
      agent.setProvider(state.selectedProviderId, state.selectedModelId, apiKey);

      // Add user message
      const attachmentNote = attachments.length ? `\n[Attached ${attachments.length} files]` : '';
      const userContent = text + attachmentNote;

      const messagesBeforeSend = [...state.messages, { role: Role.USER, content: userContent }];
      // Add user msg + agent placeholder
      setMessages([...messagesBeforeSend, { role: Role.AGENT, content: '' }]);

      try {
        // Fetch RAG context (async, before streaming)
        const agentConfig = await fetchRAGContext(text);

        // Inject provider info into config so AgentService can use overrides
        agentConfig.providerId = state.selectedProviderId;
        agentConfig.modelId = state.selectedModelId;
        agentConfig.apiKey = apiKey;

        let fullResponse = '';
        const stream = agent.sendMessageStream(text, attachments, agentConfig);

        for await (const chunk of stream) {
          if (!chunk.isComplete) {
            fullResponse += chunk.text;
            appendStreamChunk(chunk.text);
          }
        }

        // Finalize: update history, phase, parse PRD
        const result = agent.finalizeResponse(text, attachments, fullResponse);

        // Update store from agent result
        setCurrentPhase(result.phase);
        setQuestionCount(result.questionCount);
        setGeminiHistory(agent.getHistory());

        if (result.prdContent) {
          // PRD was generated
          const currentHistory = useAppStore.getState().prdHistory;
          const newVersion = {
            content: result.prdContent,
            timestamp: new Date().toISOString(),
          };
          const updatedHistory = [...currentHistory, newVersion];

          setPrdHistory(updatedHistory);
          setCurrentVersionIndex(updatedHistory.length - 1);
          setPrdContent(result.prdContent);
          setIsPrdOpen(true);

          const finalMessages = [
            ...messagesBeforeSend,
            { role: Role.AGENT, content: result.displayText },
          ];
          setMessages(finalMessages);
          saveCurrentProject({
            messages: finalMessages,
            prdContent: result.prdContent,
            prdHistory: updatedHistory,
          });

          // Optionally embed the generated PRD for future RAG retrieval
          const projectVision = useAppStore.getState().projectVision;
          const techStack = useAppStore.getState().techStack;
          if (result.prdContent && projectVision?.projectName) {
            embedAndStorePRD(result.prdContent, {
              projectName: projectVision.projectName,
              industry: projectVision.industry || '',
              stackFrontend: techStack?.frontend || '',
              stackBackend: techStack?.backend || '',
            }).catch((embedError: unknown) => {
              // Non-critical — log but don't break the flow
              console.warn('[useAgent] PRD embedding failed (non-critical):', embedError instanceof Error ? embedError.message : embedError);
            });
          }
        } else {
          // Normal response
          const finalMessages = [
            ...messagesBeforeSend,
            { role: Role.AGENT, content: fullResponse },
          ];
          setMessages(finalMessages);
          saveCurrentProject({ messages: finalMessages });
        }
      } catch (error: unknown) {
        console.error('Chat error:', error);
        const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';

        if (errorMessage.includes('API key')) {
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              content: `⚠️ **API Key Required**\n\nPlease configure your API key in **Settings > API Keys** to start generating PRDs.\n\nCurrently selected provider: **${state.selectedProviderId}**\n\nYou can also set \`GEMINI_API_KEY\` in your \`.env\` file for Gemini.`,
            };
            return updated;
          });
        } else {
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              content: `❌ Error: ${errorMessage}`,
            };
            return updated;
          });
        }
      } finally {
        setIsLoading(false);
      }
    },
    [getAgent, fetchRAGContext, setIsLoading, setMessages, appendStreamChunk, setCurrentPhase, setQuestionCount, setGeminiHistory, setPrdHistory, setCurrentVersionIndex, setPrdContent, setIsPrdOpen, saveCurrentProject]
  );

  // Audio transcription
  const transcribeAudio = useCallback(
    async (audioBlob: Blob): Promise<string> => {
      const agent = getAgent();
      const state = useAppStore.getState();
      const apiKey = resolveApiKey(state.selectedProviderId, state.apiKeys);
      return agent.transcribeAudio(audioBlob, apiKey);
    },
    [getAgent]
  );

  // Reset agent
  const resetAgent = useCallback(() => {
    const agent = getAgent();
    agent.reset();
  }, [getAgent]);

  return {
    getAgent,
    syncAgentFromStore,
    sendMessage,
    transcribeAudio,
    resetAgent,
  };
}

// ---- Helpers ----

/**
 * Resolve the API key for a given provider.
 * Priority: user-provided key in store > environment variable (Gemini only).
 */
function resolveApiKey(providerId: string, apiKeys: Record<string, string>): string {
  // Check store first
  if (apiKeys[providerId]) {
    return apiKeys[providerId];
  }

  // Fall back to env vars for Gemini
  if (providerId === 'gemini') {
    return process.env.API_KEY || process.env.GEMINI_API_KEY || '';
  }

  return '';
}
