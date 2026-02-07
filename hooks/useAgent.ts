// ============================================================
// useAgent Hook — Thin wrapper around AgentService + Zustand store
// Replaces useGemini hook with clean separation of concerns
// Now includes multi-model provider support + RAG context retrieval
// ============================================================

import { useRef, useCallback } from 'react';
import { AgentService } from '../agent/AgentService';
import { useAppStore } from '../store/useAppStore';
import { queryPRDContext, embedAndStorePRD } from '../services/pineconeService';
import type { Attachment } from '../types';
import { Role } from '../types';
import type { AgentConfig } from '../agent/types';

export function useAgent() {
  const agentRef = useRef<AgentService | null>(null);

  const store = useAppStore();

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
   * Fetch RAG context from Pinecone when in drafting/refinement phase.
   * Returns an AgentConfig with ragChunks populated.
   */
  const fetchRAGContext = useCallback(
    async (text: string): Promise<AgentConfig> => {
      const state = useAppStore.getState();
      const config: AgentConfig = {};

      // Only fetch RAG context during drafting/refinement phases
      const phase = state.currentPhase;
      if (phase !== 'drafting' && phase !== 'refinement') {
        return config;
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
      store.setIsLoading(true);

      // Resolve current provider selection from store (picks up mid-session changes)
      const apiKey = resolveApiKey(state.selectedProviderId, state.apiKeys);
      agent.setProvider(state.selectedProviderId, state.selectedModelId, apiKey);

      // Add user message
      const attachmentNote = attachments.length ? `\n[Attached ${attachments.length} files]` : '';
      const userContent = text + attachmentNote;

      const messagesBeforeSend = [...state.messages, { role: Role.USER, content: userContent }];
      // Add user msg + agent placeholder
      store.setMessages([...messagesBeforeSend, { role: Role.AGENT, content: '' }]);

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
            store.appendStreamChunk(chunk.text);
          }
        }

        // Finalize: update history, phase, parse PRD
        const result = agent.finalizeResponse(text, attachments, fullResponse);

        // Update store from agent result
        store.setCurrentPhase(result.phase);
        store.setQuestionCount(result.questionCount);
        store.setGeminiHistory(agent.getHistory());

        if (result.prdContent) {
          // PRD was generated
          const currentHistory = useAppStore.getState().prdHistory;
          const newVersion = {
            content: result.prdContent,
            timestamp: new Date().toISOString(),
          };
          const updatedHistory = [...currentHistory, newVersion];

          store.setPrdHistory(updatedHistory);
          store.setCurrentVersionIndex(updatedHistory.length - 1);
          store.setPrdContent(result.prdContent);
          store.setIsPrdOpen(true);

          const finalMessages = [
            ...messagesBeforeSend,
            { role: Role.AGENT, content: result.displayText },
          ];
          store.setMessages(finalMessages);
          store.saveCurrentProject({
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
            }).catch(() => {
              // Non-critical — don't break the flow
            });
          }
        } else {
          // Normal response
          const finalMessages = [
            ...messagesBeforeSend,
            { role: Role.AGENT, content: fullResponse },
          ];
          store.setMessages(finalMessages);
          store.saveCurrentProject({ messages: finalMessages });
        }
      } catch (error: any) {
        console.error('Chat error:', error);
        const errorMessage = error?.message || 'An unexpected error occurred';

        if (errorMessage.includes('API key')) {
          store.setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              content: `⚠️ **API Key Required**\n\nPlease configure your API key in **Settings > API Keys** to start generating PRDs.\n\nCurrently selected provider: **${state.selectedProviderId}**\n\nYou can also set \`GEMINI_API_KEY\` in your \`.env\` file for Gemini.`,
            };
            return updated;
          });
        } else {
          store.setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              content: `❌ Error: ${errorMessage}`,
            };
            return updated;
          });
        }
      } finally {
        store.setIsLoading(false);
      }
    },
    [getAgent, store, fetchRAGContext]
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
