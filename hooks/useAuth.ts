// ============================================================
// useAuth Hook — Firebase Authentication
// Manages auth state, login, signup, logout, and Google sign-in
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { isFirebaseConfigured, getFirebaseAuth } from '../services/firebaseService';
import { userService } from '../services/userService';
import type { AuthUser, AuthState } from '../types/auth';

const googleProvider = new GoogleAuthProvider();

/**
 * Convert Firebase User to our AuthUser type
 */
function toAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    error: null,
  });

  const firebaseAvailable = isFirebaseConfigured();

  // Listen to auth state changes
  useEffect(() => {
    if (!firebaseAvailable) {
      // No Firebase — skip auth, mark as loaded
      setState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: null,
      });
      return;
    }

    const auth = getFirebaseAuth();
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setState({
          user: toAuthUser(firebaseUser),
          isLoading: false,
          isAuthenticated: true,
          error: null,
        });
      } else {
        setState({
          user: null,
          isLoading: false,
          isAuthenticated: false,
          error: null,
        });
      }
    });

    return () => unsubscribe();
  }, [firebaseAvailable]);

  // ---- Create/update user document in Firestore (via service layer) ----
  const ensureUserDoc = useCallback(
    async (user: User) => {
      if (!firebaseAvailable) return;
      try {
        await userService.ensureUserDoc(user.uid, {
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        });
      } catch (err) {
        console.error('[useAuth] Failed to create user doc:', err);
      }
    },
    [firebaseAvailable]
  );

  // ---- Sign up with email/password ----
  const signUp = useCallback(
    async (email: string, password: string, displayName?: string) => {
      if (!firebaseAvailable) {
        setState(prev => ({ ...prev, error: 'Firebase not configured' }));
        return;
      }

      setState(prev => ({ ...prev, isLoading: true, error: null }));

      try {
        const auth = getFirebaseAuth();
        const credential = await createUserWithEmailAndPassword(auth, email, password);

        if (displayName) {
          await updateProfile(credential.user, { displayName });
        }

        await ensureUserDoc(credential.user);

        setState({
          user: toAuthUser(credential.user),
          isLoading: false,
          isAuthenticated: true,
          error: null,
        });
      } catch (err: unknown) {
        const code = err instanceof Error && 'code' in err ? (err as { code: string }).code : 'unknown';
        const message = getAuthErrorMessage(code);
        setState(prev => ({ ...prev, isLoading: false, error: message }));
        throw new Error(message);
      }
    },
    [firebaseAvailable, ensureUserDoc]
  );

  // ---- Login with email/password ----
  const login = useCallback(
    async (email: string, password: string) => {
      if (!firebaseAvailable) {
        setState(prev => ({ ...prev, error: 'Firebase not configured' }));
        return;
      }

      setState(prev => ({ ...prev, isLoading: true, error: null }));

      try {
        const auth = getFirebaseAuth();
        const credential = await signInWithEmailAndPassword(auth, email, password);

        setState({
          user: toAuthUser(credential.user),
          isLoading: false,
          isAuthenticated: true,
          error: null,
        });
      } catch (err: unknown) {
        const code = err instanceof Error && 'code' in err ? (err as { code: string }).code : 'unknown';
        const message = getAuthErrorMessage(code);
        setState(prev => ({ ...prev, isLoading: false, error: message }));
        throw new Error(message);
      }
    },
    [firebaseAvailable]
  );

  // ---- Google Sign-In ----
  const loginWithGoogle = useCallback(async () => {
    if (!firebaseAvailable) {
      setState(prev => ({ ...prev, error: 'Firebase not configured' }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const auth = getFirebaseAuth();
      const result = await signInWithPopup(auth, googleProvider);
      await ensureUserDoc(result.user);

      setState({
        user: toAuthUser(result.user),
        isLoading: false,
        isAuthenticated: true,
        error: null,
      });
    } catch (err: unknown) {
      const code = err instanceof Error && 'code' in err ? (err as { code: string }).code : 'unknown';
      const message = getAuthErrorMessage(code);
      setState(prev => ({ ...prev, isLoading: false, error: message }));
      throw new Error(message);
    }
  }, [firebaseAvailable, ensureUserDoc]);

  // ---- Logout ----
  const logout = useCallback(async () => {
    if (!firebaseAvailable) return;

    try {
      const auth = getFirebaseAuth();
      await signOut(auth);
      setState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        error: null,
      });
    } catch (err: unknown) {
      console.error('[useAuth] Logout error:', err);
    }
  }, [firebaseAvailable]);

  // ---- Clear error ----
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    firebaseAvailable,
    signUp,
    login,
    loginWithGoogle,
    logout,
    clearError,
  };
}

// ---- Error message mapping ----

function getAuthErrorMessage(code: string): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
      return 'No account found with this email.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed. Please try again.';
    default:
      return 'An error occurred. Please try again.';
  }
}
