// ============================================================
// GeminiProvider — Google Gemini implementation of LLMProvider
// Refactored from services/geminiApi.ts
// ============================================================

import { GoogleGenAI, type GenerateContentResponse, type Content, type Part } from '@google/genai';
import { MODEL_CATALOG } from '../../utils/constants/api';
import type { LLMProvider, LLMStreamParams, StreamChunk, UnifiedMessage, UnifiedAttachment } from './types';

/**
 * Google Gemini LLM provider implementation.
 * Communicates directly with the Gemini API using client-side streaming.
 * Also handles audio transcription via Gemini's multimodal capabilities.
 */
export class GeminiProvider implements LLMProvider {
  id = 'gemini';
  name = 'Google Gemini';
  models = MODEL_CATALOG.gemini;

  // ---- Streaming Message ----

  async *streamMessage(params: LLMStreamParams): AsyncGenerator<StreamChunk> {
    const { text, attachments, history, systemInstruction, temperature, model, apiKey } = params;

    if (!apiKey) {
      yield { text: '❌ Gemini API key is not configured. Please add it in Settings > API Keys.', isComplete: true };
      return;
    }

    const ai = new GoogleGenAI({ apiKey });

    // Convert unified history to Gemini's Content[] format
    const geminiHistory = toGeminiContents(history);

    // Build user parts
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
        config: {
          systemInstruction,
          temperature,
        },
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
        yield {
          text: '❌ Gemini API key is missing or invalid. Please check Settings > API Keys.',
          isComplete: true,
        };
      } else {
        yield { text: `Error: ${errorMessage}`, isComplete: true };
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
      const audioModel = 'gemini-3-flash-preview'; // Fast model for transcription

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
      // Cleanup preambles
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
// Conversion Helpers: UnifiedMessage <-> Gemini Content
// ============================================================

/**
 * Convert UnifiedMessage[] to Gemini's Content[] format.
 * Drops 'system' messages (Gemini uses systemInstruction config instead).
 */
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
