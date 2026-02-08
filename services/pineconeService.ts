// ============================================================
// Pinecone Service — RAG retrieval via Firebase Cloud Functions
// Calls queryPRDContext Cloud Function when Firebase is configured,
// otherwise returns empty results (graceful fallback).
// ============================================================

import { httpsCallable } from 'firebase/functions';
import { isFirebaseConfigured, getFirebaseFunctions } from './firebaseService';
import type { TechStack } from '../types';

export interface RAGQuery {
  query: string;
  techStack?: TechStack;
  industry?: string;
  topK?: number;
}

export interface RAGResult {
  chunks: string[];
  scores?: number[];
}

/**
 * Query Pinecone for relevant PRD context via Firebase Cloud Function.
 * Returns empty results when Firebase is not configured (graceful fallback).
 */
export async function queryPRDContext(ragQuery: RAGQuery): Promise<RAGResult> {
  if (!isFirebaseConfigured()) {
    console.log('[PineconeService] Firebase not configured — returning empty RAG results');
    return { chunks: [], scores: [] };
  }

  try {
    const functions = getFirebaseFunctions();
    const callable = httpsCallable<RAGQuery, RAGResult>(functions, 'queryPRDContext');
    const result = await callable({
      query: ragQuery.query,
      techStack: ragQuery.techStack,
      industry: ragQuery.industry,
      topK: ragQuery.topK || 5,
    });

    console.log(
      `[PineconeService] RAG query returned ${result.data.chunks.length} chunks`,
      result.data.scores?.[0] ? `(top score: ${result.data.scores[0].toFixed(3)})` : ''
    );

    return result.data;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[PineconeService] RAG query failed:', errorMessage);
    // Graceful fallback — don't break the app if RAG fails
    return { chunks: [], scores: [] };
  }
}

/**
 * Embed and store a PRD in Pinecone for future RAG retrieval.
 * No-op when Firebase is not configured.
 */
export async function embedAndStorePRD(
  prdContent: string,
  metadata: Record<string, string>
): Promise<void> {
  if (!isFirebaseConfigured()) {
    console.log('[PineconeService] Firebase not configured — skipping embedAndStore');
    return;
  }

  try {
    const functions = getFirebaseFunctions();
    const callable = httpsCallable(functions, 'embedAndStore');
    await callable({ prdContent, metadata });
    console.log('[PineconeService] PRD embedded and stored successfully');
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[PineconeService] embedAndStore failed:', errorMessage);
    // Non-critical — don't break the flow
  }
}
