// ============================================================
// GrokProvider — xAI Grok implementation of LLMProvider
// Uses OpenAI-compatible API format with base URL https://api.x.ai/v1
// Can work client-side (xAI supports CORS) or via proxy
// ============================================================

import { MODEL_CATALOG } from '../../utils/constants/api';
import { withRetry } from '../../utils/withRetry';
import type { LLMProvider, LLMStreamParams, StreamChunk, UnifiedMessage } from './types';

/**
 * xAI Grok LLM provider implementation.
 * Uses OpenAI-compatible API format with direct client-side streaming.
 * Grok supports CORS, so no proxy is needed.
 */
export class GrokProvider implements LLMProvider {
  id = 'grok';
  name = 'xAI Grok';
  models = MODEL_CATALOG.grok;

  private baseUrl = 'https://api.x.ai/v1';

  async *streamMessage(params: LLMStreamParams): AsyncGenerator<StreamChunk> {
    const { text, attachments, history, systemInstruction, temperature, model, apiKey } = params;

    if (!apiKey) {
      yield { text: '❌ Grok API key is not configured. Please add it in Settings > API Keys.', isComplete: true };
      return;
    }

    try {
      const messages = toGrokMessages(history, text, attachments, systemInstruction);

      const response = await withRetry(() => fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          stream: true,
        }),
      }), { maxRetries: 3, timeoutMs: 60000 });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('[GrokProvider] HTTP error:', response.status, errorBody);
        yield { text: `❌ Grok Error (${response.status}): ${errorBody}`, isComplete: true };
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        yield { text: '❌ Grok: No response stream available.', isComplete: true };
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          const data = trimmed.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              yield { text: delta, isComplete: false };
            }
          } catch {
            // Skip malformed JSON lines
          }
        }
      }

      yield { text: '', isComplete: true };
    } catch (error: unknown) {
      console.error('[GrokProvider] Error:', error);
      const message = error instanceof Error ? error.message : 'Connection failed.';
      yield { text: `❌ Grok Error: ${message}`, isComplete: true };
    }
  }
}

// ---- Types (OpenAI-compatible) ----

interface GrokMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// ---- Conversion ----

function toGrokMessages(
  history: UnifiedMessage[],
  currentText: string,
  _attachments: { data: string; mimeType: string }[],
  systemInstruction: string
): GrokMessage[] {
  const messages: GrokMessage[] = [];

  // System instruction
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }

  // History
  for (const msg of history) {
    if (msg.role === 'system') continue;
    messages.push({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content,
    });
  }

  // Current user message (Grok doesn't support image attachments in the same way)
  messages.push({ role: 'user', content: currentText });

  return messages;
}
