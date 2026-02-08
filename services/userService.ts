// ============================================================
// User Service — Firestore user document operations
// Extracted from useAuth hook to follow service layer pattern:
// Component → Hook → Service → Firebase
// ============================================================

import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseDb } from './firebaseService';

interface UserDocData {
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

/**
 * Service for managing user documents in Firestore.
 * Handles creating and ensuring user profile documents exist.
 */
export const userService = {
  /**
   * Ensure a user document exists in Firestore.
   * Creates the document with default settings if it doesn't exist.
   *
   * @param uid - The Firebase Auth user ID
   * @param userData - Basic user profile data from Firebase Auth
   */
  async ensureUserDoc(uid: string, userData: UserDocData): Promise<void> {
    const db = getFirebaseDb();
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        email: userData.email,
        displayName: userData.displayName || '',
        photoURL: userData.photoURL || '',
        createdAt: serverTimestamp(),
        settings: {
          defaultStack: null,
        },
      });
    }
  },
};
