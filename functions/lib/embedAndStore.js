"use strict";
// ============================================================
// embedAndStore — PRD Embedding Cloud Function
// Chunks a PRD, embeds with OpenAI, and upserts to Pinecone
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
exports.embedAndStore = void 0;
const functions = __importStar(require("firebase-functions"));
const pineconeClient_1 = require("./utils/pineconeClient");
const chunkPRD_1 = require("./utils/chunkPRD");
// ---- Cloud Function ----
/**
 * Embed and store a PRD in Pinecone for future RAG retrieval.
 *
 * Flow: Chunk PRD -> Embed with OpenAI -> Upsert to Pinecone
 *
 * Callable from frontend via: httpsCallable(functions, 'embedAndStore')
 */
exports.embedAndStore = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { prdContent, metadata } = data;
    if (!prdContent || typeof prdContent !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'prdContent must be a non-empty string');
    }
    try {
        // 1. Chunk the PRD into sections
        const chunks = (0, chunkPRD_1.chunkPRD)(prdContent);
        // 2. Embed all chunks
        const openai = (0, pineconeClient_1.getOpenAI)();
        const embeddingResponse = await openai.embeddings.create({
            model: pineconeClient_1.EMBEDDING_MODEL,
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
        // 4. Upsert to Pinecone (batch of 100)
        const pinecone = (0, pineconeClient_1.getPinecone)();
        const index = pinecone.index(pineconeClient_1.PINECONE_INDEX);
        const ns = index.namespace(pineconeClient_1.PINECONE_NAMESPACE);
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
        functions.logger.error('embedAndStore error', { error: error instanceof Error ? error.message : String(error) });
        if (error instanceof functions.https.HttpsError) {
            throw error;
        }
        throw new functions.https.HttpsError('internal', 'Failed to embed and store PRD', error instanceof Error ? error.message : undefined);
    }
});
//# sourceMappingURL=embedAndStore.js.map