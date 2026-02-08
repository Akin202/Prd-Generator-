import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { GridPattern } from '../components/ui/GridPattern';
import { ParticleField } from '../components/ui/ParticleField';
import { TerminalText } from '../components/ui/TerminalText';
import { GlowButton } from '../components/ui/GlowButton';
import type { AuthMode } from '../types/auth';

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, signUp, loginWithGoogle, isLoading, error, clearError } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const displayError = error || localError;

  const toggleMode = useCallback(() => {
    setMode(prev => (prev === 'login' ? 'signup' : 'login'));
    setLocalError('');
    clearError();
  }, [clearError]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLocalError('');

      if (!email.trim() || !password.trim()) {
        setLocalError('Please fill in all fields.');
        return;
      }

      if (mode === 'signup' && password.length < 6) {
        setLocalError('Password must be at least 6 characters.');
        return;
      }

      try {
        if (mode === 'login') {
          await login(email, password);
        } else {
          await signUp(email, password, displayName || undefined);
        }
        navigate('/app');
      } catch {
        // Error is set by the hook
      }
    },
    [mode, email, password, displayName, login, signUp, navigate]
  );

  const handleGoogleLogin = useCallback(async () => {
    try {
      await loginWithGoogle();
      navigate('/app');
    } catch {
      // Error is set by the hook
    }
  }, [loginWithGoogle, navigate]);

  return (
    <div className="min-h-screen bg-forge-bg text-white flex overflow-hidden">
      {/* Left: Ambient Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center">
        <GridPattern dotColor="rgba(0, 255, 136, 0.06)" fade={true} />
        <ParticleField particleCount={12} />
        {/* Back to home button (top-left) */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-3 py-2 text-sm text-zinc-500 hover:text-terminal-green hover:bg-white/[0.04] rounded-lg transition-all font-mono"
        >
          <ArrowLeft className="w-4 h-4" />
          home
        </button>
        <div className="relative z-10 text-center px-12">
          <div
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-terminal-green to-terminal-cyan flex items-center justify-center mx-auto mb-8 shadow-lg shadow-terminal-green/20 cursor-pointer hover:scale-105 transition-transform"
            onClick={() => navigate('/')}
          >
            <span className="text-forge-bg font-mono font-bold text-xl">{'{ }'}</span>
          </div>
          <h2 className="text-3xl font-bold font-display mb-4">Architect Pro</h2>
          <p className="text-zinc-500 text-sm mb-8 max-w-sm mx-auto">
            Transform product visions into production-ready technical blueprints.
          </p>
          <div className="p-4 bg-forge-card/60 border border-white/[0.06] rounded-xl backdrop-blur-sm max-w-sm mx-auto">
            <TerminalText
              sequence={[
                'initializing secure session...',
                2000,
                'connecting to AI architect...',
                2000,
                'ready to build blueprints...',
                2000,
              ]}
              className="text-xs"
              speed={30}
            />
          </div>
        </div>
      </div>

      {/* Right: Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none lg:hidden">
          <GridPattern dotColor="rgba(0, 255, 136, 0.04)" fade={true} />
        </div>

        {/* Back to home (always visible at top-right on mobile, top-right on desktop) */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-3 py-2 text-sm text-zinc-500 hover:text-terminal-green hover:bg-white/[0.04] rounded-lg transition-all font-mono lg:hidden"
        >
          <ArrowLeft className="w-4 h-4" />
          home
        </button>

        <div className="relative w-full max-w-md">
          {/* Logo (mobile only) */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8 lg:hidden"
          >
            <div className="inline-flex items-center gap-3 mb-4 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-terminal-green to-terminal-cyan flex items-center justify-center shadow-lg shadow-terminal-green/20">
                <span className="text-forge-bg font-mono font-bold text-sm">{'{ }'}</span>
              </div>
              <span className="text-2xl font-bold font-display bg-gradient-to-r from-terminal-green to-terminal-cyan bg-clip-text text-transparent">
                Architect Pro
              </span>
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-2xl font-bold font-display mb-2 flex items-center gap-2">
              <span className="text-terminal-green/60 font-mono text-lg">&gt;_</span>
              {mode === 'login' ? 'authenticate' : 'create_account'}
              <span className="w-2 h-5 bg-terminal-green animate-typing-cursor" />
            </h1>
            <p className="text-zinc-500 text-sm font-mono">
              {mode === 'login'
                ? '// welcome back. sign in to continue.'
                : '// create your account to get started.'}
            </p>
          </motion.div>

          {/* Auth Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-forge-card border border-white/[0.06] rounded-2xl p-8 shadow-2xl"
          >
            {/* Google Sign-In */}
            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3.5 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-terminal-green/20 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-6"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-xs text-zinc-600 font-mono">// or</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence mode="wait">
                {mode === 'signup' && (
                  <motion.div
                    key="displayName"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="block text-sm font-medium text-zinc-400 mb-1.5 font-mono">name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                      <input
                        type="text"
                        value={displayName}
                        onChange={e => setDisplayName(e.target.value)}
                        placeholder="your name"
                        className="w-full pl-11 pr-4 py-3 bg-forge-input border border-white/[0.06] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-terminal-green/40 focus:ring-1 focus:ring-terminal-green/20 transition-all font-mono text-sm"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5 font-mono">email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full pl-11 pr-4 py-3 bg-forge-input border border-white/[0.06] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-terminal-green/40 focus:ring-1 focus:ring-terminal-green/20 transition-all font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5 font-mono">password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'min 6 characters' : 'your password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full pl-11 pr-11 py-3 bg-forge-input border border-white/[0.06] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-terminal-green/40 focus:ring-1 focus:ring-terminal-green/20 transition-all font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error */}
              <AnimatePresence>
                {displayError && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="flex items-start gap-2 p-3 bg-terminal-red/10 border border-terminal-red/20 rounded-xl"
                  >
                    <AlertCircle className="w-4 h-4 text-terminal-red mt-0.5 shrink-0" />
                    <span className="text-sm text-terminal-red/80 font-mono">{displayError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <GlowButton
                type="submit"
                disabled={isLoading}
                className="w-full"
                size="md"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-forge-bg/30 border-t-forge-bg rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? 'sign_in' : 'create_account'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </GlowButton>
            </form>

            {/* Toggle mode */}
            <p className="text-center text-sm text-zinc-500 mt-6 font-mono">
              {mode === 'login' ? '// no account? ' : '// have an account? '}
              <button
                onClick={toggleMode}
                className="text-terminal-cyan hover:text-terminal-cyan/80 font-medium transition-colors"
              >
                {mode === 'login' ? 'sign_up' : 'sign_in'}
              </button>
            </p>
          </motion.div>

          {/* Skip Auth */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-center mt-6">
            <button
              onClick={() => navigate('/app')}
              className="text-sm text-zinc-600 hover:text-zinc-400 transition-colors font-mono"
            >
              continue without account {'->'} 
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
