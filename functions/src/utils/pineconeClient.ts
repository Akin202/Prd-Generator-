// ============================================================
// Shared Pinecone & OpenAI Client Initialization
// Lazy-initialized to avoid cold start issues with missing keys
// ============================================================

import * as functions from 'firebase-functions';
import { Pinecone } from '@pinecone-database/pinecone';
import OpenAI from 'openai';

export const PINECONE_INDEX = process.env.PINECONE_INDEX || 'architect-pro-prd';
export const PINECONE_NAMESPACE = 'prd-full';
export const EMBEDDING_MODEL = 'text-embedding-3-small';
export const DEFAULT_TOP_K = 5;

let pineconeClient: Pinecone | null = null;
let openaiClient: OpenAI | null = null;

/**
 * Get or create the Pinecone client.
 * Throws a Firebase HttpsError if the API key is not configured.
 */
export function getPinecone(): Pinecone {
  if (!pineconeClient) {
    const apiKey = process.env.PINECONE_API_KEY || functions.config().pinecone?.api_key;
    if (!apiKey) throw new functions.https.HttpsError('failed-precondition', 'PINECONE_API_KEY not configured');
    pineconeClient = new Pinecone({ apiKey });
  }
  return pineconeClient;
}

/**
 * Get or create the OpenAI client (used for embeddings).
 * Throws a Firebase HttpsError if the API key is not configured.
 */
export function getOpenAI(): OpenAI {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY || functions.config().openai?.api_key;
    if (!apiKey) throw new functions.https.HttpsError('failed-precondition', 'OPENAI_API_KEY not configured');
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}
