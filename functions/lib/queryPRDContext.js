"use strict";
// ============================================================
// queryPRDContext — Pinecone RAG Query Cloud Function
// Embeds a query with OpenAI and retrieves relevant PRD chunks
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.queryPRDContext = void 0;
const functions = __importStar(require("firebase-functions"));
const pineconeClient_1 = require("./utils/pineconeClient");
// ---- Cloud Function ----
/**
 * Query Pinecone for relevant PRD context chunks.
 *
 * Flow: Embed query with OpenAI -> Query Pinecone with metadata filters -> Return top chunks
 *
 * Callable from frontend via: httpsCallable(functions, 'queryPRDContext')
 */
exports.queryPRDContext = functions.https.onCall(async (data, context) => {
    var _a;
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { query, techStack, industry, topK = pineconeClient_1.DEFAULT_TOP_K } = data;
    if (!query || typeof query !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'query must be a non-empty string');
    }
    try {
        // 1. Embed the query using OpenAI
        const openai = (0, pineconeClient_1.getOpenAI)();
        const embeddingResponse = await openai.embeddings.create({
            model: pineconeClient_1.EMBEDDING_MODEL,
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
        const pinecone = (0, pineconeClient_1.getPinecone)();
        const index = pinecone.index(pineconeClient_1.PINECONE_INDEX);
        const ns = index.namespace(pineconeClient_1.PINECONE_NAMESPACE);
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
        functions.logger.error('queryPRDContext error', { error: error instanceof Error ? error.message : String(error) });
        if (error instanceof functions.https.HttpsError) {
            throw error;
        }
        throw new functions.https.HttpsError('internal', 'Failed to query PRD context', error instanceof Error ? error.message : undefined);
    }
});
//# sourceMappingURL=queryPRDContext.js.map