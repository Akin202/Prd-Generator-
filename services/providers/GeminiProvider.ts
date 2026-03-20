// ============================================================
// GeminiProvider — Google Gemini implementation of LLMProvider
// Supports free tier via Cloud Function fallback when no API key
// ============================================================

import { GoogleGenAI, type GenerateContentResponse, type Content, type Part } from '@google/genai';
import { httpsCallable } from 'firebase/functions';
import { isFirebaseConfigured, getFirebaseFunctions } from '../firebaseService';
import { MODEL_CATALOG } from '../../utils/constants/api';
import { withRetry } from '../../utils/withRetry';
import type { LLMProvider, LLMStreamParams, StreamChunk, UnifiedMessage } from './types';

// ---- Free tier types ----

interface FreeGenerateRequest {
  model: string;
  messages: Array<{ role: string; content: string }>;
  systemInstruction: string;
  temperature: number;
}

interface FreeGenerateResponse {
  text?: string;
  error?: string;
  freeUsage?: {
    messagesUsed: number;
    messagesLimit: number;
    generationsUsed: number;
    generationsLimit: number;
  };
}

/**
 * Google Gemini LLM provider implementation.
 * - With API key: direct browser streaming via @google/genai
 * - Without API key: proxied through freeGenerate Cloud Function (server key, limited usage)
 */
export class GeminiProvider implements LLMProvider {
  id = 'gemini';
  name = 'Google Gemini';
  models = MODEL_CATALOG.gemini;

  // ---- Streaming Message ----

  async *streamMessage(params: LLMStreamParams): AsyncGenerator<StreamChunk> {
    if (!params.apiKey) {
      yield* this.streamViaFreeTier(params);
      return;
    }

    yield* this.streamDirect(params);
  }

  // ---- Direct streaming (user's own key) ----

  private async *streamDirect(params: LLMStreamParams): AsyncGenerator<StreamChunk> {
    const { text, attachments, history, systemInstruction, temperature, model, apiKey } = params;

    const ai = new GoogleGenAI({ apiKey });
    const geminiHistory = toGeminiContents(history);

    const userParts: Part[] = [{ text }];
    for (const att of attachments) {
      userParts.push({ inlineData: { data: att.data, mimeType: att.mimeType } });
    }

    const newContent: Content = { role: 'user', parts: userParts };
    const sessionContents = [...geminiHistory, newContent];

    try {
      const responseStream = await ai.models.generateContentStream({
        model,
        contents: sessionContents,
        config: { systemInstruction, temperature },
      });

      for await (const chunk of responseStream) {
        const c = chunk as GenerateContentResponse;
        const textChunk = c.text || '';
        yield { text: textChunk, isComplete: false };
      }

      yield { text: '', isComplete: true };
    } catch (error: unknown) {
      console.error('[GeminiProvider] Stream error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
      if (errorMessage.includes('API key') || errorMessage.includes('API_KEY')) {
        yield { text: '❌ Gemini API key is missing or invalid. Please check Settings > API Keys.', isComplete: true };
      } else {
        yield { text: `Error: ${errorMessage}`, isComplete: true };
      }
    }
  }

  // ---- Free tier (proxied through Cloud Function) ----

  private async *streamViaFreeTier(params: LLMStreamParams): AsyncGenerator<StreamChunk> {
    const { text, history, systemInstruction, temperature, model } = params;

    if (!isFirebaseConfigured()) {
      yield {
        text: '❌ No API key configured and Firebase is not available. Please add a Gemini API key in Settings > API Keys.',
        isComplete: true,
      };
      return;
    }

    try {
      const functions = getFirebaseFunctions();
      const freeGenerate = httpsCallable<FreeGenerateRequest, FreeGenerateResponse>(
        functions,
        'freeGenerate'
      );

      const messages = toFreeMessages(history, text);

      const response = await withRetry(
        () => freeGenerate({ model, messages, systemInstruction, temperature }),
        { maxRetries: 2, timeoutMs: 120000 }
      );

      const result = response.data;

      if (result.error) {
        yield { text: `⚠️ ${result.error}`, isComplete: true };
        return;
      }

      if (result.text) {
        let output = result.text;

        // Append free usage info
        if (result.freeUsage) {
          const remaining = result.freeUsage.generationsLimit - result.freeUsage.generationsUsed;
          if (remaining > 0) {
            output += `\n\n---\n*🆓 Free tier: ${remaining} of ${result.freeUsage.generationsLimit} PRD generations remaining*`;
          }
        }

        yield { text: output, isComplete: false };
      }

      yield { text: '', isComplete: true };
    } catch (error: unknown) {
      console.error('[GeminiProvider] Free tier error:', error);
      const message = error instanceof Error ? error.message : 'Free tier request failed.';

      if (message.includes('unauthenticated') || message.includes('UNAUTHENTICATED')) {
        yield {
          text: '⚠️ **Sign in required** to use the free tier. Please sign in, or add your own Gemini API key in Settings.',
          isComplete: true,
        };
      } else {
        yield { text: `❌ Free tier error: ${message}`, isComplete: true };
      }
    }
  }

  // ---- Audio Transcription ----

  async transcribeAudio(base64Data: string, mimeType: string, apiKey: string): Promise<string> {
    if (!apiKey) {
      throw new Error('Gemini API key is not configured.');
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const audioModel = 'gemini-3-flash-preview';

      const response = await ai.models.generateContent({
        model: audioModel,
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType } },
            {
              text: 'Output ONLY the verbatim transcription of this audio. Absolutely NO introductory text, NO preambles, NO conversational filler like "Sure" or "Here is the transcript". If you hear silence, return an empty string. JUST THE WORDS SPOKEN.',
            },
          ],
        },
      });

      let transcript = response.text || '';
      transcript = transcript.replace(
        /^(Of course!|Sure!|Here is the (verbatim )?transcription of the audio:?|Transcript:?|Here's what I heard:?)\s*/i,
        ''
      );
      transcript = transcript.replace(/^["']|["']$/g, '');

      return transcript.trim();
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Unknown transcription error';
      if (errorMessage.includes('API key')) {
        throw new Error('Gemini API key is missing or invalid. Please check Settings > API Keys.');
      }
      console.error('[GeminiProvider] Transcription error:', e);
      return '';
    }
  }
}

// ============================================================
// Conversion Helpers
// ============================================================

function toGeminiContents(messages: UnifiedMessage[]): Content[] {
  return messages
    .filter((m) => m.role !== 'system')
    .map((msg) => {
      const parts: Part[] = [{ text: msg.content }];

      if (msg.attachments) {
        for (const att of msg.attachments) {
          parts.push({ inlineData: { data: att.data, mimeType: att.mimeType } });
        }
      }

      return {
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts,
      } as Content;
    });
}

function toFreeMessages(
  history: UnifiedMessage[],
  currentText: string
): Array<{ role: string; content: string }> {
  const messages = history
    .filter((m) => m.role !== 'system')
    .map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      content: msg.content,
    }));

  messages.push({ role: 'user', content: currentText });

  return messages;
}
