// ============================================================
// ProtectedRoute — Redirects to auth page if not authenticated
// When Firebase is not configured, allows access (localStorage mode)
// ============================================================

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading, firebaseAvailable } = useAuth();

  // If Firebase is not configured, allow access (localStorage fallback mode)
  if (!firebaseAvailable) {
    return <>{children}</>;
  }

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-forge-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-3 border-terminal-green/30 border-t-terminal-green rounded-full animate-spin" />
          <p className="text-zinc-500 text-sm font-mono">&gt;_ loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to auth page if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};
