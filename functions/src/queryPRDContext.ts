// ============================================================
// queryPRDContext — Pinecone RAG Query Cloud Function
// Embeds a query with OpenAI and retrieves relevant PRD chunks
// ============================================================

import * as functions from 'firebase-functions';
import {
  getPinecone,
  getOpenAI,
  PINECONE_INDEX,
  PINECONE_NAMESPACE,
  EMBEDDING_MODEL,
  DEFAULT_TOP_K,
} from './utils/pineconeClient';

// ---- Types ----

interface QueryPRDContextRequest {
  query: string;
  techStack?: {
    frontend?: string;
    backend?: string;
  };
  industry?: string;
  topK?: number;
}

interface QueryPRDContextResponse {
  chunks: string[];
  scores: number[];
}

// ---- Cloud Function ----

/**
 * Query Pinecone for relevant PRD context chunks.
 *
 * Flow: Embed query with OpenAI -> Query Pinecone with metadata filters -> Return top chunks
 *
 * Callable from frontend via: httpsCallable(functions, 'queryPRDContext')
 */
export const queryPRDContext = functions.https.onCall(
  async (data: QueryPRDContextRequest, context): Promise<QueryPRDContextResponse> => {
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
      const filter: Record<string, { $eq: string }> = {};
      if (techStack?.frontend) {
        filter['stack_frontend'] = { $eq: techStack.frontend };
      }
      if (techStack?.backend) {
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
      const chunks: string[] = [];
      const scores: number[] = [];

      if (queryResult.matches) {
        for (const match of queryResult.matches) {
          if (match.metadata?.text) {
            chunks.push(match.metadata.text as string);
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
    } catch (error: unknown) {
      functions.logger.error('queryPRDContext error', { error: error instanceof Error ? error.message : String(error) });

      if (error instanceof functions.https.HttpsError) {
        throw error;
      }

      throw new functions.https.HttpsError(
        'internal',
        'Failed to query PRD context',
        error instanceof Error ? error.message : undefined
      );
    }
  }
);
