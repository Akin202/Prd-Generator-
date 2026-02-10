// ============================================================
// ClaudeProvider — Anthropic Claude implementation of LLMProvider
// Uses Firebase Cloud Function proxy (Anthropic blocks CORS)
// ============================================================

import { httpsCallable } from 'firebase/functions';
import { isFirebaseConfigured, getFirebaseFunctions } from '../firebaseService';
import { MODEL_CATALOG } from '../../utils/constants/api';
import { withRetry } from '../../utils/withRetry';
import type { LLMProvider, LLMStreamParams, StreamChunk, UnifiedMessage } from './types';

/**
 * Anthropic Claude LLM provider implementation.
 * Uses Firebase Cloud Function proxy to bypass CORS restrictions.
 * Supports BYOK (bring your own key) model.
 */
export class ClaudeProvider implements LLMProvider {
  id = 'claude';
  name = 'Anthropic Claude';
  models = MODEL_CATALOG.claude;

  async *streamMessage(params: LLMStreamParams): AsyncGenerator<StreamChunk> {
    const { text, attachments, history, systemInstruction, temperature, model, apiKey } = params;

    if (!apiKey) {
      yield { text: '❌ Claude API key is not configured. Please add it in Settings > API Keys.', isComplete: true };
      return;
    }

    if (!isFirebaseConfigured()) {
      yield { text: '❌ Firebase is not configured. Claude requires the Cloud Function proxy to bypass CORS.', isComplete: true };
      return;
    }

    try {
      const functions = getFirebaseFunctions();
      const proxyLLM = httpsCallable<ProxyLLMRequest, ProxyLLMResponse>(functions, 'proxyLLM');

      // Build messages in Anthropic format
      const anthropicMessages = toAnthropicMessages(history, text, attachments);

      const response = await withRetry(
        () => proxyLLM({
          provider: 'claude',
          model,
          messages: anthropicMessages,
          systemInstruction,
          temperature,
          apiKey,
        }),
        { maxRetries: 3, timeoutMs: 60000 }
      );

      const result = response.data;

      if (result.error) {
        yield { text: `❌ Claude Error: ${result.error}`, isComplete: true };
        return;
      }

      // The proxy returns the full text (non-streaming through callable)
      // We emit it as a single chunk
      if (result.text) {
        yield { text: result.text, isComplete: false };
      }
      yield { text: '', isComplete: true };
    } catch (error: unknown) {
      console.error('[ClaudeProvider] Error:', error);
      const message = error instanceof Error ? error.message : 'Failed to reach Claude via proxy.';
      yield { text: `❌ Claude Error: ${message}`, isComplete: true };
    }
  }
}

// ---- Types for the proxy function ----

interface ProxyLLMRequest {
  provider: string;
  model: string;
  messages: AnthropicMessage[];
  systemInstruction: string;
  temperature: number;
  apiKey: string;
}

interface ProxyLLMResponse {
  text?: string;
  error?: string;
}

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string | AnthropicContentBlock[];
}

interface AnthropicContentBlock {
  type: 'text' | 'image';
  text?: string;
  source?: {
    type: 'base64';
    media_type: string;
    data: string;
  };
}

// ---- Conversion ----

function toAnthropicMessages(
  history: UnifiedMessage[],
  currentText: string,
  attachments: { data: string; mimeType: string }[]
): AnthropicMessage[] {
  const messages: AnthropicMessage[] = [];

  // Convert history (skip system messages — handled separately)
  for (const msg of history) {
    if (msg.role === 'system') continue;

    messages.push({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content,
    });
  }

  // Build current user message
  if (attachments.length > 0) {
    const content: AnthropicContentBlock[] = [];
    for (const att of attachments) {
      content.push({
        type: 'image',
        source: {
          type: 'base64',
          media_type: att.mimeType,
          data: att.data,
        },
      });
    }
    content.push({ type: 'text', text: currentText });
    messages.push({ role: 'user', content });
  } else {
    messages.push({ role: 'user', content: currentText });
  }

  return messages;
}
