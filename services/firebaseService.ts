// ============================================================
// Firebase Configuration & Initialization
// Central Firebase setup: Auth, Firestore, Functions
// ============================================================

import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import {
  getFirestore,
  type Firestore,
  connectFirestoreEmulator,
} from 'firebase/firestore';
import {
  getFunctions,
  type Functions,
  connectFunctionsEmulator,
} from 'firebase/functions';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || '',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.FIREBASE_APP_ID || '',
};

// Validate configuration
const isConfigured = !!(firebaseConfig.apiKey && firebaseConfig.projectId);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let functions: Functions | null = null;

/**
 * Initialize Firebase services.
 * Safe to call multiple times — returns cached instances.
 */
export function initializeFirebase(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  functions: Functions;
} {
  if (!isConfigured) {
    console.warn(
      '[Firebase] Not configured. Set FIREBASE_* env vars in .env file. Falling back to localStorage.'
    );
    throw new Error('Firebase not configured');
  }

  if (!app) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    functions = getFunctions(app);

    // Connect to emulators in development
    if (process.env.NODE_ENV === 'development' && process.env.USE_FIREBASE_EMULATORS === 'true') {
      connectFirestoreEmulator(db, 'localhost', 8080);
      connectFunctionsEmulator(functions, 'localhost', 5001);
      console.log('[Firebase] Connected to local emulators');
    }

    console.log('[Firebase] Initialized successfully');
  }

  return {
    app: app!,
    auth: auth!,
    db: db!,
    functions: functions!,
  };
}

/**
 * Check if Firebase is configured (env vars present).
 */
export function isFirebaseConfigured(): boolean {
  return isConfigured;
}

/**
 * Get Firebase Auth instance (lazy init).
 */
export function getFirebaseAuth(): Auth {
  return initializeFirebase().auth;
}

/**
 * Get Firestore instance (lazy init).
 */
export function getFirebaseDb(): Firestore {
  return initializeFirebase().db;
}

/**
 * Get Firebase Functions instance (lazy init).
 */
export function getFirebaseFunctions(): Functions {
  return initializeFirebase().functions;
}
