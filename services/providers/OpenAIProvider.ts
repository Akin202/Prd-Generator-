// ============================================================
// OpenAIProvider — OpenAI implementation of LLMProvider
// Uses Firebase Cloud Function proxy (CORS-safe)
// ============================================================

import { httpsCallable } from 'firebase/functions';
import { isFirebaseConfigured, getFirebaseFunctions } from '../firebaseService';
import { MODEL_CATALOG } from '../../utils/constants/api';
import { withRetry } from '../../utils/withRetry';
import type { LLMProvider, LLMStreamParams, StreamChunk, UnifiedMessage } from './types';

/**
 * OpenAI LLM provider implementation.
 * Uses Firebase Cloud Function proxy for CORS-safe communication.
 * Supports BYOK (bring your own key) model.
 */
export class OpenAIProvider implements LLMProvider {
  id = 'openai';
  name = 'OpenAI';
  models = MODEL_CATALOG.openai;

  async *streamMessage(params: LLMStreamParams): AsyncGenerator<StreamChunk> {
    const { text, attachments, history, systemInstruction, temperature, model, apiKey } = params;

    if (!apiKey) {
      yield { text: '❌ OpenAI API key is not configured. Please add it in Settings > API Keys.', isComplete: true };
      return;
    }

    if (!isFirebaseConfigured()) {
      yield { text: '❌ Firebase is not configured. OpenAI requires the Cloud Function proxy to bypass CORS.', isComplete: true };
      return;
    }

    try {
      const functions = getFirebaseFunctions();
      const proxyLLM = httpsCallable<ProxyLLMRequest, ProxyLLMResponse>(functions, 'proxyLLM');

      const openaiMessages = toOpenAIMessages(history, text, attachments, systemInstruction);

      const response = await withRetry(
        () => proxyLLM({
          provider: 'openai',
          model,
          messages: openaiMessages,
          systemInstruction,
          temperature,
          apiKey,
        }),
        { maxRetries: 3, timeoutMs: 60000 }
      );

      const result = response.data;

      if (result.error) {
        yield { text: `❌ OpenAI Error: ${result.error}`, isComplete: true };
        return;
      }

      if (result.text) {
        yield { text: result.text, isComplete: false };
      }
      yield { text: '', isComplete: true };
    } catch (error: unknown) {
      console.error('[OpenAIProvider] Error:', error);
      const message = error instanceof Error ? error.message : 'Failed to reach OpenAI via proxy.';
      yield { text: `❌ OpenAI Error: ${message}`, isComplete: true };
    }
  }
}

// ---- Types ----

interface ProxyLLMRequest {
  provider: string;
  model: string;
  messages: OpenAIMessage[];
  systemInstruction: string;
  temperature: number;
  apiKey: string;
}

interface ProxyLLMResponse {
  text?: string;
  error?: string;
}

interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | OpenAIContentPart[];
}

interface OpenAIContentPart {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: {
    url: string;
  };
}

// ---- Conversion ----

function toOpenAIMessages(
  history: UnifiedMessage[],
  currentText: string,
  attachments: { data: string; mimeType: string }[],
  systemInstruction: string
): OpenAIMessage[] {
  const messages: OpenAIMessage[] = [];

  // System message first
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }

  // Convert history
  for (const msg of history) {
    if (msg.role === 'system') continue;
    messages.push({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content,
    });
  }

  // Current user message
  if (attachments.length > 0) {
    const content: OpenAIContentPart[] = [];
    content.push({ type: 'text', text: currentText });
    for (const att of attachments) {
      content.push({
        type: 'image_url',
        image_url: { url: `data:${att.mimeType};base64,${att.data}` },
      });
    }
    messages.push({ role: 'user', content });
  } else {
    messages.push({ role: 'user', content: currentText });
  }

  return messages;
}
