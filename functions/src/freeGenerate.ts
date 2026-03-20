// ============================================================
// freeGenerate — Free-Tier Gemini Cloud Function
// Uses server-side GEMINI_API_KEY for users without their own key.
// Tracks usage per user: max 3 PRD generations (≈50 messages).
// ============================================================

import * as functions from 'firebase-functions';
import { GoogleGenAI } from '@google/genai';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

// ---- Config ----

const FREE_TIER_MAX_GENERATIONS = 3;
const FREE_TIER_MAX_MESSAGES = 50;

// ---- Types ----

interface FreeGenerateRequest {
  model: string;
  messages: Array<{
    role: 'user' | 'model';
    content: string;
  }>;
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

// ---- Cloud Function ----

export const freeGenerate = functions
  .runWith({
    timeoutSeconds: 300,
    memory: '512MB',
  })
  .https.onCall(
    async (data: FreeGenerateRequest, context): Promise<FreeGenerateResponse> => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Sign in to use the free tier.'
        );
      }

      const uid = context.auth.uid;
      const db = getFirestore();
      const usageRef = db.collection('freeUsage').doc(uid);

      // Check free tier limits
      const usageDoc = await usageRef.get();
      const usage = usageDoc.data() || { messageCount: 0, generationCount: 0 };

      if (usage.generationCount >= FREE_TIER_MAX_GENERATIONS) {
        return {
          error: `You've used all ${FREE_TIER_MAX_GENERATIONS} free PRD generations. Add your own API key in Settings to continue.`,
          freeUsage: {
            messagesUsed: usage.messageCount,
            messagesLimit: FREE_TIER_MAX_MESSAGES,
            generationsUsed: usage.generationCount,
            generationsLimit: FREE_TIER_MAX_GENERATIONS,
          },
        };
      }

      if (usage.messageCount >= FREE_TIER_MAX_MESSAGES) {
        return {
          error: `Free tier message limit reached (${FREE_TIER_MAX_MESSAGES}). Add your own API key in Settings to continue.`,
          freeUsage: {
            messagesUsed: usage.messageCount,
            messagesLimit: FREE_TIER_MAX_MESSAGES,
            generationsUsed: usage.generationCount,
            generationsLimit: FREE_TIER_MAX_GENERATIONS,
          },
        };
      }

      // Get server-side Gemini key
      const geminiKey = process.env.GEMINI_API_KEY;
      if (!geminiKey) {
        throw new functions.https.HttpsError(
          'internal',
          'Free tier is not configured. Server Gemini key missing.'
        );
      }

      const { model, messages, systemInstruction, temperature } = data;

      if (!model || typeof model !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'model is required.');
      }
      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        throw new functions.https.HttpsError('invalid-argument', 'messages must be a non-empty array.');
      }

      const safeTemp = typeof temperature === 'number' ? Math.min(Math.max(temperature, 0), 2) : 0.7;

      functions.logger.info('freeGenerate called', {
        uid,
        model,
        messageCount: messages.length,
        freeUsage: { messages: usage.messageCount, generations: usage.generationCount },
      });

      try {
        const ai = new GoogleGenAI({ apiKey: geminiKey });

        // Convert messages to Gemini Content format
        const contents = messages.map((msg) => ({
          role: msg.role === 'model' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        }));

        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction: systemInstruction || undefined,
            temperature: safeTemp,
          },
        });

        const text = response.text || '';

        // Check if this response contains a PRD (increment generation count)
        const hasPrd = text.toLowerCase().includes('[start_prd]');

        // Update usage counters
        await usageRef.set(
          {
            messageCount: FieldValue.increment(1),
            generationCount: hasPrd ? FieldValue.increment(1) : usage.generationCount,
            lastUsed: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );

        const updatedMessages = usage.messageCount + 1;
        const updatedGenerations = usage.generationCount + (hasPrd ? 1 : 0);

        return {
          text,
          freeUsage: {
            messagesUsed: updatedMessages,
            messagesLimit: FREE_TIER_MAX_MESSAGES,
            generationsUsed: updatedGenerations,
            generationsLimit: FREE_TIER_MAX_GENERATIONS,
          },
        };
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        functions.logger.error('freeGenerate error', { uid, model, error: errorMessage });

        return { error: `Generation failed: ${errorMessage}` };
      }
    }
  );
