// ============================================================
// SettingsPage — Tabbed settings: Profile, API Keys, Model Prefs
// ============================================================

import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  User,
  Key,
  Cpu,
  Sparkles,
  LogOut,
  Eye,
  EyeOff,
  Check,
  Save,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../utils/cn';
import { MODEL_CATALOG, PROVIDER_INFO } from '../utils/constants/api';

type SettingsTab = 'profile' | 'apikeys' | 'models';

const TABS: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
  { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
  { id: 'apikeys', label: 'API Keys', icon: <Key className="w-4 h-4" /> },
  { id: 'models', label: 'Model Preferences', icon: <Cpu className="w-4 h-4" /> },
];

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/');
  }, [logout, navigate]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/app')}
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold">Settings</span>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-1 p-1 bg-white/[0.03] border border-white/[0.06] rounded-xl mb-8">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center',
                activeTab === tab.id
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'profile' && <ProfileTab user={user} onLogout={handleLogout} />}
          {activeTab === 'apikeys' && <ApiKeysTab />}
          {activeTab === 'models' && <ModelPreferencesTab />}
        </motion.div>
      </main>
    </div>
  );
};

// ============================================================
// Profile Tab
// ============================================================
interface ProfileTabProps {
  user: { uid: string; email: string | null; displayName: string | null; photoURL: string | null } | null;
  onLogout: () => void;
}

const ProfileTab: React.FC<ProfileTabProps> = ({ user, onLogout }) => (
  <div className="space-y-6">
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6">
      <h3 className="text-lg font-semibold mb-6">Account</h3>
      <div className="flex items-center gap-5 mb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-2xl font-bold shadow-lg shadow-indigo-500/20">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            user?.displayName?.[0] || user?.email?.[0] || '?'
          )}
        </div>
        <div>
          <p className="text-white font-semibold text-lg">{user?.displayName || 'Anonymous'}</p>
          <p className="text-zinc-500 text-sm">{user?.email || 'No email'}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1.5">Display Name</label>
          <input
            type="text"
            value={user?.displayName || ''}
            disabled
            className="w-full px-4 py-3 bg-white/[0.03] border border-white/[0.06] rounded-xl text-zinc-400 text-sm cursor-not-allowed"
          />
          <p className="text-xs text-zinc-600 mt-1">
            Name is managed through your authentication provider.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1.5">Email</label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="w-full px-4 py-3 bg-white/[0.03] border border-white/[0.06] rounded-xl text-zinc-400 text-sm cursor-not-allowed"
          />
        </div>
      </div>
    </div>

    <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6">
      <h3 className="text-lg font-semibold mb-4">Session</h3>
      <button
        onClick={onLogout}
        className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-xl text-sm font-medium transition-all"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>
    </div>
  </div>
);

// ============================================================
// API Keys Tab
// ============================================================
const ApiKeysTab: React.FC = () => {
  const { apiKeys, setApiKey } = useAppStore();
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<string | null>(null);

  const providers = Object.entries(PROVIDER_INFO);

  const toggleVisibility = (id: string) => {
    setVisibleKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSave = (providerId: string, value: string) => {
    setApiKey(providerId, value);
    setSaved(providerId);
    setTimeout(() => setSaved(null), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-2">API Keys</h3>
        <p className="text-zinc-500 text-sm mb-6">
          Enter your own API keys for each provider. Keys are stored locally and never sent to our servers.
        </p>

        <div className="space-y-5">
          {providers.map(([id, info]) => (
            <ApiKeyInput
              key={id}
              providerId={id}
              label={info.name}
              icon={info.icon}
              placeholder={info.placeholder}
              value={apiKeys[id] || ''}
              isVisible={!!visibleKeys[id]}
              isSaved={saved === id}
              onToggleVisibility={() => toggleVisibility(id)}
              onSave={(val) => handleSave(id, val)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

interface ApiKeyInputProps {
  providerId: string;
  label: string;
  icon: string;
  placeholder: string;
  value: string;
  isVisible: boolean;
  isSaved: boolean;
  onToggleVisibility: () => void;
  onSave: (value: string) => void;
}

const ApiKeyInput: React.FC<ApiKeyInputProps> = ({
  label,
  icon,
  placeholder,
  value,
  isVisible,
  isSaved,
  onToggleVisibility,
  onSave,
}) => {
  const [localValue, setLocalValue] = useState(value);

  const handleBlur = () => {
    if (localValue !== value) {
      onSave(localValue);
    }
  };

  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-medium text-zinc-300 mb-2">
        <span>{icon}</span>
        {label}
        {isSaved && (
          <span className="flex items-center gap-1 text-green-400 text-xs font-normal">
            <Check className="w-3 h-3" />
            Saved
          </span>
        )}
      </label>
      <div className="relative">
        <input
          type={isVisible ? 'text' : 'password'}
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleBlur();
          }}
          placeholder={placeholder}
          className="w-full px-4 py-3 pr-20 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleVisibility}
            className="p-1.5 text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => onSave(localValue)}
            className="p-1.5 text-zinc-500 hover:text-indigo-400 transition-colors"
          >
            <Save className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// Model Preferences Tab
// ============================================================
const ModelPreferencesTab: React.FC = () => {
  const { selectedProviderId, selectedModelId, setSelectedProvider, apiKeys } = useAppStore();

  const availableProviders = Object.entries(PROVIDER_INFO).filter(
    ([id]) => id === 'gemini' || !!apiKeys[id]
  );

  const currentModels = MODEL_CATALOG[selectedProviderId] || [];

  return (
    <div className="space-y-6">
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-2">Default Provider</h3>
        <p className="text-zinc-500 text-sm mb-5">
          Select your preferred AI provider. Providers without an API key configured will be marked as unavailable.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(PROVIDER_INFO).map(([id, info]) => {
            const hasKey = id === 'gemini' || !!apiKeys[id];
            const isSelected = selectedProviderId === id;

            return (
              <button
                key={id}
                onClick={() => {
                  if (hasKey) {
                    const models = MODEL_CATALOG[id] || [];
                    const defaultModel = models[0]?.id || '';
                    setSelectedProvider(id, defaultModel);
                  }
                }}
                disabled={!hasKey}
                className={cn(
                  'flex items-center gap-3 p-4 rounded-xl text-left transition-all border',
                  isSelected
                    ? 'bg-indigo-500/15 border-indigo-500/40 ring-1 ring-indigo-500/20'
                    : hasKey
                      ? 'bg-white/[0.03] border-white/[0.06] hover:border-zinc-600/50'
                      : 'bg-white/[0.02] border-white/[0.04] opacity-50 cursor-not-allowed'
                )}
              >
                <span className="text-2xl">{info.icon}</span>
                <div className="flex-1">
                  <p className={cn('text-sm font-medium', isSelected ? 'text-indigo-300' : 'text-zinc-300')}>
                    {info.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {hasKey ? `${(MODEL_CATALOG[id] || []).length} models` : 'API key required'}
                  </p>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-2">Model Selection</h3>
        <p className="text-zinc-500 text-sm mb-5">
          Choose a model for the selected provider.
        </p>

        <div className="space-y-2">
          {currentModels.map((model) => (
            <button
              key={model.id}
              onClick={() => setSelectedProvider(selectedProviderId, model.id)}
              className={cn(
                'w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left',
                selectedModelId === model.id
                  ? 'bg-indigo-500/15 border-indigo-500/40 ring-1 ring-indigo-500/20'
                  : 'bg-white/[0.03] border-white/[0.06] hover:border-zinc-600/50'
              )}
            >
              <div>
                <p className={cn('text-sm font-medium', selectedModelId === model.id ? 'text-indigo-300' : 'text-zinc-300')}>
                  {model.name}
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {model.contextWindow >= 1000000
                    ? `${(model.contextWindow / 1000000).toFixed(0)}M tokens`
                    : `${(model.contextWindow / 1000).toFixed(0)}K tokens`}
                  {model.supportsVision && ' · Vision'}
                  {model.supportsStreaming && ' · Streaming'}
                </p>
              </div>
              {selectedModelId === model.id && (
                <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
