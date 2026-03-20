"use strict";
// ============================================================
// proxyLLM — Multi-Model LLM Proxy Cloud Function
// Proxies browser requests to Anthropic or OpenAI APIs
// ============================================================
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.proxyLLM = void 0;
const functions = __importStar(require("firebase-functions"));
const openai_1 = __importDefault(require("openai"));
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
const firestore_1 = require("firebase-admin/firestore");
const rateLimiter_1 = require("./utils/rateLimiter");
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
exports.proxyLLM = functions
    .runWith({
    timeoutSeconds: 300,
    memory: '512MB',
})
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required to use the LLM proxy.');
    }
    // Rate limiting
    const { allowed, remaining, resetAt } = await (0, rateLimiter_1.checkRateLimit)(context.auth.uid);
    if (!allowed) {
        throw new functions.https.HttpsError('resource-exhausted', `Rate limit exceeded. Max 50 requests per hour. Resets at ${resetAt.toISOString()}.`);
    }
    functions.logger.info('Rate limit check passed', { uid: context.auth.uid, remaining });
    const { provider, model, messages, systemInstruction, temperature, apiKey } = data;
    if (!provider || !['claude', 'openai'].includes(provider)) {
        throw new functions.https.HttpsError('invalid-argument', `Invalid provider: "${provider}". Supported: claude, openai.`);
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
            const db = (0, firestore_1.getFirestore)();
            db.collection('tokenUsage').add({
                uid: context.auth.uid,
                provider,
                model,
                inputTokens: usage.inputTokens,
                outputTokens: usage.outputTokens,
                timestamp: firestore_1.FieldValue.serverTimestamp(),
            }).catch((err) => functions.logger.error('Token logging failed', { error: err.message }));
        }
        return result;
    }
    catch (error) {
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
});
// ---- Claude handler ----
async function handleClaude(params) {
    const { model, messages, systemInstruction, temperature, apiKey } = params;
    const anthropic = new sdk_1.default({ apiKey });
    try {
        const response = await anthropic.messages.create({
            model,
            max_tokens: 8192,
            temperature,
            system: systemInstruction || undefined,
            messages: messages,
        });
        const text = response.content
            .filter((block) => block.type === 'text')
            .map((block) => block.text)
            .join('');
        return {
            text,
            usage: {
                inputTokens: response.usage.input_tokens,
                outputTokens: response.usage.output_tokens,
            },
        };
    }
    catch (error) {
        const statusCode = error instanceof Error && 'status' in error ? error.status : 0;
        const errorMsg = error instanceof Error ? error.message : 'Check model name and message format.';
        if (statusCode === 401)
            return { error: 'Invalid Anthropic API key. Please check your key in Settings.' };
        if (statusCode === 429)
            return { error: 'Anthropic rate limit exceeded. Please wait a moment and try again.' };
        if (statusCode === 400)
            return { error: `Anthropic bad request: ${errorMsg}` };
        throw error;
    }
}
// ---- OpenAI handler ----
async function handleOpenAI(params) {
    var _a, _b, _c;
    const { model, messages, temperature, apiKey } = params;
    const openai = new openai_1.default({ apiKey });
    try {
        const isReasoningModel = model.startsWith('o1') || model.startsWith('o3');
        const response = await openai.chat.completions.create({
            model,
            messages: messages,
            ...(isReasoningModel ? {} : { temperature }),
        });
        const text = ((_b = (_a = response.choices[0]) === null || _a === void 0 ? void 0 : _a.message) === null || _b === void 0 ? void 0 : _b.content) || '';
        return {
            text,
            usage: response.usage
                ? {
                    inputTokens: response.usage.prompt_tokens,
                    outputTokens: (_c = response.usage.completion_tokens) !== null && _c !== void 0 ? _c : 0,
                }
                : undefined,
        };
    }
    catch (error) {
        const statusCode = error instanceof Error && 'status' in error ? error.status : 0;
        const errorMsg = error instanceof Error ? error.message : 'Check model name and message format.';
        if (statusCode === 401)
            return { error: 'Invalid OpenAI API key. Please check your key in Settings.' };
        if (statusCode === 429)
            return { error: 'OpenAI rate limit exceeded. Please wait a moment and try again.' };
        if (statusCode === 400)
            return { error: `OpenAI bad request: ${errorMsg}` };
        throw error;
    }
}
//# sourceMappingURL=proxyLLM.js.map