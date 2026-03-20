// ============================================================
// Firebase Cloud Functions — Architect Pro
// Clean barrel export: one function per file
// ============================================================

import * as admin from 'firebase-admin';

// Initialize Firebase Admin (must happen before function imports)
admin.initializeApp();

// ---- Export all Cloud Functions ----
export { proxyLLM } from './proxyLLM';
export { freeGenerate } from './freeGenerate';
export { queryPRDContext } from './queryPRDContext';
export { embedAndStore } from './embedAndStore';
