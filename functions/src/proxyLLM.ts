// ============================================================
// proxyLLM — Multi-Model LLM Proxy Cloud Function
// Proxies browser requests to Anthropic or OpenAI APIs
// ============================================================

import * as functions from 'firebase-functions';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { checkRateLimit } from './utils/rateLimiter';

// ---- Types ----

/** Message format varies by provider — validated at runtime */
interface ProviderMessage {
  role: string;
  content: string | Record<string, unknown>[] | unknown;
  [key: string]: unknown;
}

interface ProxyLLMRequest {
  provider: 'claude' | 'openai';
  model: string;
  messages: ProviderMessage[];
  systemInstruction: string;
  temperature: number;
  apiKey: string;
}

interface ProxyLLMResponse {
  text?: string;
  error?: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

// ---- Cloud Function ----

/**
 * proxyLLM — Firebase Callable Function
 *
 * Proxies LLM requests from the browser to Anthropic or OpenAI APIs,
 * bypassing CORS restrictions. Uses the "bring your own key" model:
 * the user's API key is passed from the frontend per request.
 *
 * Callable from frontend via: httpsCallable(functions, 'proxyLLM')
 */
export const proxyLLM = functions
  .runWith({
    timeoutSeconds: 300,
    memory: '512MB',
  })
  .https.onCall(
    async (data: ProxyLLMRequest, context): Promise<ProxyLLMResponse> => {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'Authentication required to use the LLM proxy.'
        );
      }

      // Rate limiting
      const { allowed, remaining, resetAt } = await checkRateLimit(context.auth.uid);
      if (!allowed) {
        throw new functions.https.HttpsError(
          'resource-exhausted',
          `Rate limit exceeded. Max 50 requests per hour. Resets at ${resetAt.toISOString()}.`
        );
      }
      functions.logger.info('Rate limit check passed', { uid: context.auth.uid, remaining });

      const { provider, model, messages, systemInstruction, temperature, apiKey } = data;

      if (!provider || !['claude', 'openai'].includes(provider)) {
        throw new functions.https.HttpsError(
          'invalid-argument',
          `Invalid provider: "${provider}". Supported: claude, openai.`
        );
      }

      if (!model || typeof model !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'model must be a non-empty string.');
      }

      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        throw new functions.https.HttpsError('invalid-argument', 'messages must be a non-empty array.');
      }

      if (!apiKey || typeof apiKey !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'apiKey must be a non-empty string.');
      }

      const safeTemperature = typeof temperature === 'number' ? Math.min(Math.max(temperature, 0), 2) : 0.7;

      functions.logger.info('proxyLLM called', {
        userId: context.auth.uid,
        provider,
        model,
        messageCount: messages.length,
      });

      try {
        const result = provider === 'claude'
          ? await handleClaude({ model, messages, systemInstruction, temperature: safeTemperature, apiKey })
          : await handleOpenAI({ model, messages, temperature: safeTemperature, apiKey });

        // Log token usage to Firestore (fire-and-forget)
        const usage = result.usage;
        if (usage) {
          const db = getFirestore();
          db.collection('tokenUsage').add({
            uid: context.auth.uid,
            provider,
            model,
            inputTokens: usage.inputTokens,
            outputTokens: usage.outputTokens,
            timestamp: FieldValue.serverTimestamp(),
          }).catch((err: Error) => functions.logger.error('Token logging failed', { error: err.message }));
        }

        return result;
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        functions.logger.error('proxyLLM error', {
          provider,
          model,
          userId: context.auth.uid,
          error: errorMessage,
        });

        if (error instanceof functions.https.HttpsError) {
          throw error;
        }

        return {
          error: errorMessage || `Unknown ${provider} error.`,
        };
      }
    }
  );

// ---- Claude handler ----

async function handleClaude(params: {
  model: string;
  messages: ProviderMessage[];
  systemInstruction: string;
  temperature: number;
  apiKey: string;
}): Promise<ProxyLLMResponse> {
  const { model, messages, systemInstruction, temperature, apiKey } = params;
  const anthropic = new Anthropic({ apiKey });

  try {
    const response = await anthropic.messages.create({
      model,
      max_tokens: 8192,
      temperature,
      system: systemInstruction || undefined,
      messages: messages as Anthropic.MessageParam[],
    });

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('');

    return {
      text,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  } catch (error: unknown) {
    const statusCode = error instanceof Error && 'status' in error ? (error as { status: number }).status : 0;
    const errorMsg = error instanceof Error ? error.message : 'Check model name and message format.';
    if (statusCode === 401) return { error: 'Invalid Anthropic API key. Please check your key in Settings.' };
    if (statusCode === 429) return { error: 'Anthropic rate limit exceeded. Please wait a moment and try again.' };
    if (statusCode === 400) return { error: `Anthropic bad request: ${errorMsg}` };
    throw error;
  }
}

// ---- OpenAI handler ----

async function handleOpenAI(params: {
  model: string;
  messages: ProviderMessage[];
  temperature: number;
  apiKey: string;
}): Promise<ProxyLLMResponse> {
  const { model, messages, temperature, apiKey } = params;
  const openai = new OpenAI({ apiKey });

  try {
    const isReasoningModel = model.startsWith('o1') || model.startsWith('o3');

    const response = await openai.chat.completions.create({
      model,
      messages: messages as OpenAI.ChatCompletionMessageParam[],
      ...(isReasoningModel ? {} : { temperature }),
    });

    const text = response.choices[0]?.message?.content || '';

    return {
      text,
      usage: response.usage
        ? {
            inputTokens: response.usage.prompt_tokens,
            outputTokens: response.usage.completion_tokens ?? 0,
          }
        : undefined,
    };
  } catch (error: unknown) {
    const statusCode = error instanceof Error && 'status' in error ? (error as { status: number }).status : 0;
    const errorMsg = error instanceof Error ? error.message : 'Check model name and message format.';
    if (statusCode === 401) return { error: 'Invalid OpenAI API key. Please check your key in Settings.' };
    if (statusCode === 429) return { error: 'OpenAI rate limit exceeded. Please wait a moment and try again.' };
    if (statusCode === 400) return { error: `OpenAI bad request: ${errorMsg}` };
    throw error;
  }
}
