// ============================================================
// UserMenu — Dropdown showing user info + logout button
// Shows in the sidebar or header when authenticated
// ============================================================

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const UserMenu: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, firebaseAvailable, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Don't render if Firebase is not configured or user is not authenticated
  if (!firebaseAvailable || !isAuthenticated || !user) {
    return null;
  }

  const initials = user.displayName
    ? user.displayName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user.email?.charAt(0).toUpperCase() || '?';

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/[0.06] transition-colors w-full"
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName || 'User'}
            className="w-8 h-8 rounded-lg object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-terminal-green to-terminal-cyan flex items-center justify-center text-xs font-bold text-forge-bg">
            {initials}
          </div>
        )}
        <div className="flex-1 text-left min-w-0">
          <p className="text-sm font-medium text-zinc-200 truncate">
            {user.displayName || 'User'}
          </p>
          <p className="text-xs text-zinc-500 truncate">{user.email}</p>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-zinc-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute bottom-full left-0 right-0 mb-1 bg-forge-card border border-white/[0.08] rounded-xl shadow-2xl overflow-hidden z-50">
          <div className="p-1">
            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/app/settings');
              }}
              className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/[0.06] rounded-lg transition-colors"
            >
              <Settings className="w-4 h-4 text-zinc-500" />
              Settings
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="flex items-center gap-2.5 w-full px-3 py-2.5 text-sm text-terminal-red hover:bg-terminal-red/10 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
