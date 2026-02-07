"use strict";
// ============================================================
// Firebase Cloud Functions — Architect Pro
// Gateway for:
//   1. proxyLLM — Multi-model LLM proxy (Claude, OpenAI)
//   2. queryPRDContext / embedAndStore — Pinecone RAG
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
exports.embedAndStore = exports.queryPRDContext = exports.proxyLLM = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const pinecone_1 = require("@pinecone-database/pinecone");
const openai_1 = __importDefault(require("openai"));
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
// Initialize Firebase Admin
admin.initializeApp();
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
    timeoutSeconds: 300, // 5 minutes — LLM responses can be slow
    memory: '512MB',
})
    .https.onCall(async (data, context) => {
    // ---- Auth check ----
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required to use the LLM proxy.');
    }
    const { provider, model, messages, systemInstruction, temperature, apiKey } = data;
    // ---- Validate inputs ----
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
        if (provider === 'claude') {
            return await handleClaude({ model, messages, systemInstruction, temperature: safeTemperature, apiKey });
        }
        else {
            return await handleOpenAI({ model, messages, temperature: safeTemperature, apiKey });
        }
    }
    catch (error) {
        functions.logger.error('proxyLLM error', {
            provider,
            model,
            userId: context.auth.uid,
            error: (error === null || error === void 0 ? void 0 : error.message) || error,
        });
        // If it's already an HttpsError, re-throw it
        if (error instanceof functions.https.HttpsError) {
            throw error;
        }
        // Return a structured error response rather than throwing,
        // so the frontend can display a user-friendly message
        return {
            error: (error === null || error === void 0 ? void 0 : error.message) || `Unknown ${provider} error.`,
        };
    }
});
// ---- Claude handler (Anthropic SDK) ----
async function handleClaude(params) {
    const { model, messages, systemInstruction, temperature, apiKey } = params;
    const anthropic = new sdk_1.default({ apiKey });
    try {
        const response = await anthropic.messages.create({
            model,
            max_tokens: 8192,
            temperature,
            system: systemInstruction || undefined,
            messages,
        });
        // Extract text from content blocks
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
        // Handle Anthropic-specific errors
        if ((error === null || error === void 0 ? void 0 : error.status) === 401) {
            return { error: 'Invalid Anthropic API key. Please check your key in Settings.' };
        }
        if ((error === null || error === void 0 ? void 0 : error.status) === 429) {
            return { error: 'Anthropic rate limit exceeded. Please wait a moment and try again.' };
        }
        if ((error === null || error === void 0 ? void 0 : error.status) === 400) {
            return { error: `Anthropic bad request: ${(error === null || error === void 0 ? void 0 : error.message) || 'Check model name and message format.'}` };
        }
        throw error;
    }
}
// ---- OpenAI handler (OpenAI SDK) ----
async function handleOpenAI(params) {
    var _a, _b, _c;
    const { model, messages, temperature, apiKey } = params;
    const openai = new openai_1.default({ apiKey });
    try {
        // Determine if this is an o-series (reasoning) model
        const isReasoningModel = model.startsWith('o1') || model.startsWith('o3');
        const response = await openai.chat.completions.create({
            model,
            messages,
            // o-series models don't support temperature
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
        // Handle OpenAI-specific errors
        if ((error === null || error === void 0 ? void 0 : error.status) === 401) {
            return { error: 'Invalid OpenAI API key. Please check your key in Settings.' };
        }
        if ((error === null || error === void 0 ? void 0 : error.status) === 429) {
            return { error: 'OpenAI rate limit exceeded. Please wait a moment and try again.' };
        }
        if ((error === null || error === void 0 ? void 0 : error.status) === 400) {
            return { error: `OpenAI bad request: ${(error === null || error === void 0 ? void 0 : error.message) || 'Check model name and message format.'}` };
        }
        throw error;
    }
}
// ============================================================
// SECTION 2: Pinecone RAG — queryPRDContext & embedAndStore
// ============================================================
// ---- Configuration ----
const PINECONE_INDEX = process.env.PINECONE_INDEX || 'architect-pro-prd';
const PINECONE_NAMESPACE = 'prd-full';
const EMBEDDING_MODEL = 'text-embedding-3-small';
const DEFAULT_TOP_K = 5;
// Lazy-init clients (to avoid cold start issues with missing keys)
let pineconeClient = null;
let openaiClient = null;
function getPinecone() {
    var _a;
    if (!pineconeClient) {
        const apiKey = process.env.PINECONE_API_KEY || ((_a = functions.config().pinecone) === null || _a === void 0 ? void 0 : _a.api_key);
        if (!apiKey)
            throw new functions.https.HttpsError('failed-precondition', 'PINECONE_API_KEY not configured');
        pineconeClient = new pinecone_1.Pinecone({ apiKey });
    }
    return pineconeClient;
}
function getOpenAI() {
    var _a;
    if (!openaiClient) {
        const apiKey = process.env.OPENAI_API_KEY || ((_a = functions.config().openai) === null || _a === void 0 ? void 0 : _a.api_key);
        if (!apiKey)
            throw new functions.https.HttpsError('failed-precondition', 'OPENAI_API_KEY not configured');
        openaiClient = new openai_1.default({ apiKey });
    }
    return openaiClient;
}
// ---- Cloud Function: queryPRDContext ----
/**
 * Query Pinecone for relevant PRD context chunks.
 *
 * Flow: Embed query with OpenAI -> Query Pinecone with metadata filters -> Return top chunks
 *
 * Callable from frontend via: httpsCallable(functions, 'queryPRDContext')
 */
exports.queryPRDContext = functions.https.onCall(async (data, context) => {
    var _a;
    // Auth check
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { query, techStack, industry, topK = DEFAULT_TOP_K } = data;
    if (!query || typeof query !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'query must be a non-empty string');
    }
    try {
        // 1. Embed the query using OpenAI
        const openai = getOpenAI();
        const embeddingResponse = await openai.embeddings.create({
            model: EMBEDDING_MODEL,
            input: query,
        });
        const queryVector = embeddingResponse.data[0].embedding;
        // 2. Build metadata filter
        const filter = {};
        if (techStack === null || techStack === void 0 ? void 0 : techStack.frontend) {
            filter['stack_frontend'] = { $eq: techStack.frontend };
        }
        if (techStack === null || techStack === void 0 ? void 0 : techStack.backend) {
            filter['stack_backend'] = { $eq: techStack.backend };
        }
        if (industry) {
            filter['industry'] = { $eq: industry };
        }
        // 3. Query Pinecone
        const pinecone = getPinecone();
        const index = pinecone.index(PINECONE_INDEX);
        const ns = index.namespace(PINECONE_NAMESPACE);
        const queryResult = await ns.query({
            vector: queryVector,
            topK,
            includeMetadata: true,
            filter: Object.keys(filter).length > 0 ? filter : undefined,
        });
        // 4. Extract text chunks and scores
        const chunks = [];
        const scores = [];
        if (queryResult.matches) {
            for (const match of queryResult.matches) {
                if ((_a = match.metadata) === null || _a === void 0 ? void 0 : _a.text) {
                    chunks.push(match.metadata.text);
                    scores.push(match.score || 0);
                }
            }
        }
        functions.logger.info('queryPRDContext', {
            userId: context.auth.uid,
            queryLength: query.length,
            resultsCount: chunks.length,
            topScore: scores[0] || 0,
        });
        return { chunks, scores };
    }
    catch (error) {
        functions.logger.error('queryPRDContext error', error);
        if (error instanceof functions.https.HttpsError) {
            throw error;
        }
        throw new functions.https.HttpsError('internal', 'Failed to query PRD context', error.message);
    }
});
// ---- Cloud Function: embedAndStore ----
/**
 * Embed and store a PRD in Pinecone for future RAG retrieval.
 * Optional function for in-app PRD submission.
 *
 * Flow: Chunk PRD -> Embed with OpenAI -> Upsert to Pinecone
 */
exports.embedAndStore = functions.https.onCall(async (data, context) => {
    // Auth check
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { prdContent, metadata } = data;
    if (!prdContent || typeof prdContent !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'prdContent must be a non-empty string');
    }
    try {
        // 1. Chunk the PRD into sections (split by ## headers)
        const chunks = chunkPRD(prdContent);
        // 2. Embed all chunks
        const openai = getOpenAI();
        const embeddingResponse = await openai.embeddings.create({
            model: EMBEDDING_MODEL,
            input: chunks.map(c => c.text),
        });
        // 3. Prepare Pinecone vectors
        const vectors = chunks.map((chunk, i) => ({
            id: `${context.auth.uid}_${metadata.projectName}_${i}`,
            values: embeddingResponse.data[i].embedding,
            metadata: {
                text: chunk.text,
                section: chunk.section,
                userId: context.auth.uid,
                projectName: metadata.projectName,
                industry: metadata.industry || '',
                stack_frontend: metadata.stackFrontend || '',
                stack_backend: metadata.stackBackend || '',
                createdAt: new Date().toISOString(),
            },
        }));
        // 4. Upsert to Pinecone
        const pinecone = getPinecone();
        const index = pinecone.index(PINECONE_INDEX);
        const ns = index.namespace(PINECONE_NAMESPACE);
        // Batch upsert (Pinecone supports up to 100 vectors per batch)
        const batchSize = 100;
        for (let i = 0; i < vectors.length; i += batchSize) {
            const batch = vectors.slice(i, i + batchSize);
            await ns.upsert(batch);
        }
        functions.logger.info('embedAndStore', {
            userId: context.auth.uid,
            projectName: metadata.projectName,
            chunksStored: vectors.length,
        });
        return { success: true, chunksStored: vectors.length };
    }
    catch (error) {
        functions.logger.error('embedAndStore error', error);
        if (error instanceof functions.https.HttpsError) {
            throw error;
        }
        throw new functions.https.HttpsError('internal', 'Failed to embed and store PRD', error.message);
    }
});
/**
 * Split a PRD into chunks by ## headers.
 * Each chunk includes the header + body text.
 */
function chunkPRD(prdContent) {
    const chunks = [];
    const sections = prdContent.split(/(?=^## )/m);
    for (const section of sections) {
        const trimmed = section.trim();
        if (!trimmed)
            continue;
        // Extract section name from first line
        const firstLine = trimmed.split('\n')[0];
        const sectionName = firstLine.replace(/^#+\s*/, '').trim() || 'Introduction';
        // If section is too long (> 2000 chars), split further by ### headers
        if (trimmed.length > 2000) {
            const subsections = trimmed.split(/(?=^### )/m);
            for (const sub of subsections) {
                const subTrimmed = sub.trim();
                if (subTrimmed) {
                    chunks.push({
                        text: subTrimmed.slice(0, 2000),
                        section: sectionName,
                    });
                }
            }
        }
        else {
            chunks.push({
                text: trimmed,
                section: sectionName,
            });
        }
    }
    return chunks;
}
//# sourceMappingURL=index.js.map