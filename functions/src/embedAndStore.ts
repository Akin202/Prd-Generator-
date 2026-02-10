// ============================================================
// embedAndStore — PRD Embedding Cloud Function
// Chunks a PRD, embeds with OpenAI, and upserts to Pinecone
// ============================================================

import * as functions from 'firebase-functions';
import {
  getPinecone,
  getOpenAI,
  PINECONE_INDEX,
  PINECONE_NAMESPACE,
  EMBEDDING_MODEL,
} from './utils/pineconeClient';
import { chunkPRD } from './utils/chunkPRD';

// ---- Types ----

interface EmbedAndStoreRequest {
  prdContent: string;
  metadata: {
    projectName: string;
    industry?: string;
    stackFrontend?: string;
    stackBackend?: string;
    [key: string]: string | undefined;
  };
}

// ---- Cloud Function ----

/**
 * Embed and store a PRD in Pinecone for future RAG retrieval.
 *
 * Flow: Chunk PRD -> Embed with OpenAI -> Upsert to Pinecone
 *
 * Callable from frontend via: httpsCallable(functions, 'embedAndStore')
 */
export const embedAndStore = functions.https.onCall(
  async (data: EmbedAndStoreRequest, context): Promise<{ success: boolean; chunksStored: number }> => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const { prdContent, metadata } = data;

    if (!prdContent || typeof prdContent !== 'string') {
      throw new functions.https.HttpsError('invalid-argument', 'prdContent must be a non-empty string');
    }

    try {
      // 1. Chunk the PRD into sections
      const chunks = chunkPRD(prdContent);

      // 2. Embed all chunks
      const openai = getOpenAI();
      const embeddingResponse = await openai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: chunks.map(c => c.text),
      });

      // 3. Prepare Pinecone vectors
      const vectors = chunks.map((chunk, i) => ({
        id: `${context.auth!.uid}_${metadata.projectName}_${i}`,
        values: embeddingResponse.data[i].embedding,
        metadata: {
          text: chunk.text,
          section: chunk.section,
          userId: context.auth!.uid,
          projectName: metadata.projectName,
          industry: metadata.industry || '',
          stack_frontend: metadata.stackFrontend || '',
          stack_backend: metadata.stackBackend || '',
          createdAt: new Date().toISOString(),
        },
      }));

      // 4. Upsert to Pinecone (batch of 100)
      const pinecone = getPinecone();
      const index = pinecone.index(PINECONE_INDEX);
      const ns = index.namespace(PINECONE_NAMESPACE);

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
    } catch (error: unknown) {
      functions.logger.error('embedAndStore error', { error: error instanceof Error ? error.message : String(error) });

      if (error instanceof functions.https.HttpsError) {
        throw error;
      }

      throw new functions.https.HttpsError(
        'internal',
        'Failed to embed and store PRD',
        error instanceof Error ? error.message : undefined
      );
    }
  }
);
