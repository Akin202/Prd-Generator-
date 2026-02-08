// ============================================================
// Services Barrel Export
// ============================================================

// Firebase
export {
  initializeFirebase,
  isFirebaseConfigured,
  getFirebaseAuth,
  getFirebaseDb,
  getFirebaseFunctions,
} from './firebaseService';

// Storage
export { StorageService, storageService } from './storageService';

// Pinecone RAG
export { queryPRDContext, embedAndStorePRD } from './pineconeService';
export type { RAGQuery, RAGResult } from './pineconeService';

// Multi-model provider system
export { providerRegistry, ProviderRegistry } from './providers';
export type { LLMProvider, LLMStreamParams, StreamChunk, UnifiedMessage, UnifiedAttachment } from './providers';
