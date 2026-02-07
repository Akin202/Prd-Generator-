// ============================================================
// LLMProvider Interface — Provider-agnostic abstraction
// All model providers implement this interface
// ============================================================

import type { ModelOption } from '../../utils/constants/api';

/**
 * Unified message format — provider-neutral.
 * Each provider converts to its native format internally.
 */
export interface UnifiedMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  attachments?: UnifiedAttachment[];
}

export interface UnifiedAttachment {
  data: string; // base64
  mimeType: string;
}

/**
 * Parameters passed to every LLM stream call.
 */
export interface LLMStreamParams {
  text: string;
  attachments: UnifiedAttachment[];
  history: UnifiedMessage[];
  systemInstruction: string;
  temperature: number;
  model: string;
  apiKey: string;
}

/**
 * A single chunk yielded during streaming.
 */
export interface StreamChunk {
  text: string;
  isComplete: boolean;
}

/**
 * The core interface every provider must implement.
 */
export interface LLMProvider {
  /** Unique provider identifier: 'gemini' | 'claude' | 'openai' | 'grok' */
  id: string;

  /** Human-readable name: 'Google Gemini' */
  name: string;

  /** Available models for this provider */
  models: ModelOption[];

  /**
   * Stream a message response from the provider.
   * Yields text chunks, ending with { text: '', isComplete: true }.
   */
  streamMessage(params: LLMStreamParams): AsyncGenerator<StreamChunk>;

  /**
   * Optional: Transcribe audio to text.
   * Currently only Gemini supports this natively.
   */
  transcribeAudio?(base64: string, mimeType: string, apiKey: string): Promise<string>;
}
