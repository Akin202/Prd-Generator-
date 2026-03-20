// ============================================================
// Agent Service — High-level orchestration layer
// Coordinates: message -> phase context -> LLM Provider -> parse -> result
// Now provider-agnostic via the ProviderRegistry
// ============================================================

import { providerRegistry } from '../services/providers';
import type { LLMProvider, UnifiedMessage, UnifiedAttachment } from '../services/providers/types';
import { ConversationManager } from './ConversationManager';
import { parsePRDFromResponse } from './PRDParser';
import { getPhaseContext } from './prompts/phasePrompts';
import { SYSTEM_INSTRUCTION } from './prompts/systemPrompt';
import { API_CONFIG } from '../utils/constants/api';
import type { AgentResponse, StreamChunk, AgentConfig } from './types';
import type { Attachment, GeminiContent, ConversationPhase, PRDMetadata } from '../types';
import { toUnifiedMessages } from '../types/gemini';

export class AgentService {
  private conversationManager: ConversationManager;
  private history: GeminiContent[] = [];

  // Current provider state (can be changed between messages)
  private providerId: string = 'gemini';
  private modelId: string = API_CONFIG.mainModel;
  private providerApiKey: string = '';

  constructor() {
    this.conversationManager = new ConversationManager();
  }

  // ---- Provider Management ----

  /**
   * Set the active provider, model, and API key.
   * Called by useAgent whenever the user changes model selection.
   */
  setProvider(providerId: string, modelId: string, apiKey: string): void {
    this.providerId = providerId;
    this.modelId = modelId;
    this.providerApiKey = apiKey;
  }

  private getProvider(): LLMProvider {
    const provider = providerRegistry.get(this.providerId);
    if (!provider) {
      throw new Error(`Provider "${this.providerId}" is not registered.`);
    }
    return provider;
  }

  // ---- History Management ----

  getHistory(): GeminiContent[] {
    return this.history;
  }

  setHistory(history: GeminiContent[]): void {
    this.history = history;
  }

  // ---- Phase Management (delegated to ConversationManager) ----

  getPhase(): ConversationPhase {
    return this.conversationManager.getPhase();
  }

  setPhase(phase: ConversationPhase): void {
    this.conversationManager.setPhase(phase);
  }

  getMetadata(): PRDMetadata {
    return this.conversationManager.getMetadata();
  }

  setMetadata(metadata: Partial<PRDMetadata>): void {
    this.conversationManager.setMetadata(metadata);
  }

  getQuestionCount(): number {
    return this.conversationManager.getQuestionCount();
  }

  // ---- Core: Send Message (Streaming) ----

  /**
   * Send a message to the agent and receive streaming chunks.
   * Uses whichever provider is currently set.
   * After the stream completes, call `finalizeResponse` with the full text.
   */
  async *sendMessageStream(
    text: string,
    attachments: Attachment[],
    config?: AgentConfig
  ): AsyncGenerator<StreamChunk> {
    // Resolve provider from config overrides or current state
    const pid = config?.providerId || this.providerId;
    const mid = config?.modelId || this.modelId;
    const key = config?.apiKey || this.providerApiKey;
    const temp = config?.temperature ?? API_CONFIG.temperature;

    const provider = providerRegistry.get(pid);
    if (!provider) {
      yield { text: `❌ Provider "${pid}" is not available.`, isComplete: true };
      return;
    }

    const phase = this.conversationManager.getPhase();
    const questionCount = this.conversationManager.getQuestionCount();

    // Build phase context
    const phaseContext = getPhaseContext(phase, questionCount);
    const augmentedText = `${phaseContext}\n${text}`;

    // Build system instruction (static memory + optional RAG chunks)
    let systemInstruction = SYSTEM_INSTRUCTION;
    if (config?.ragChunks && config.ragChunks.length > 0) {
      systemInstruction += `\n\n**REFERENCE CONTEXT (from similar PRDs):**\n${config.ragChunks.join('\n---\n')}`;
    }

    // Convert history to unified format for the provider
    const unifiedHistory: UnifiedMessage[] = toUnifiedMessages(this.history);

    // Convert attachments to unified format
    const unifiedAttachments: UnifiedAttachment[] = attachments.map((att) => ({
      data: att.inlineData.data,
      mimeType: att.inlineData.mimeType,
    }));

    // Stream from the selected provider
    yield* provider.streamMessage({
      text: augmentedText,
      attachments: unifiedAttachments,
      history: unifiedHistory,
      systemInstruction,
      temperature: temp,
      model: mid,
      apiKey: key,
    });
  }

  /**
   * After streaming completes, finalize the response:
   * - Update history (stored in Gemini format for backward compat)
   * - Update phase tracking
   * - Parse PRD content
   */
  finalizeResponse(userText: string, attachments: Attachment[], fullResponse: string): AgentResponse {
    // Build the same augmented text used in the stream
    const phase = this.conversationManager.getPhase();
    const questionCount = this.conversationManager.getQuestionCount();
    const phaseContext = getPhaseContext(phase, questionCount);

    // Append to history (kept in GeminiContent format for Firestore compat)
    const userContent: GeminiContent = {
      role: 'user',
      parts: [
        { text: `${phaseContext}\n${userText}` },
        ...attachments.map(att => ({ inlineData: att.inlineData })),
      ],
    };
    const modelContent: GeminiContent = {
      role: 'model',
      parts: [{ text: fullResponse }],
    };
    this.history.push(userContent);
    this.history.push(modelContent);

    // Update phase/metadata (may strip PRD tags if too early)
    const phaseResult = this.conversationManager.processAgentResponse(fullResponse);
    const responseToUse = phaseResult.sanitizedText;

    // Parse PRD from the (possibly sanitized) response
    const parseResult = parsePRDFromResponse(responseToUse);

    // If PRD was generated, move to refinement
    if (parseResult.hasPrd && phaseResult.phase === 'drafting') {
      this.conversationManager.setPhase('refinement');
    }

    return {
      fullText: responseToUse,
      displayText: parseResult.displayText,
      prdContent: parseResult.prdContent,
      phase: this.conversationManager.getPhase(),
      questionCount: phaseResult.questionCount,
      metadata: phaseResult.metadata,
    };
  }

  // ---- Audio Transcription ----

  /**
   * Transcribe audio using the current provider (falls back to Gemini).
   */
  async transcribeAudio(audioBlob: Blob, apiKey?: string): Promise<string> {
    const base64 = await blobToBase64(audioBlob);

    // Try current provider first, fall back to Gemini
    const provider = this.getProvider();
    if (provider.transcribeAudio) {
      return provider.transcribeAudio(base64, audioBlob.type, apiKey || this.providerApiKey);
    }

    // Fallback: use Gemini for transcription regardless of selected provider
    const gemini = providerRegistry.get('gemini');
    if (gemini?.transcribeAudio) {
      const geminiKey = apiKey || this.providerApiKey || process.env.API_KEY || process.env.GEMINI_API_KEY || '';
      return gemini.transcribeAudio(base64, audioBlob.type, geminiKey);
    }

    throw new Error('No provider supports audio transcription.');
  }

  // ---- Reset ----

  reset(): void {
    this.history = [];
    this.conversationManager.reset();
  }
}

// ---- Helpers ----

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(blob);
  });
}
