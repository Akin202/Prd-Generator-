import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Key,
  Cpu,
  LogOut,
  Eye,
  EyeOff,
  Check,
  Save,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAppStore } from '../stores/useAppStore';
import { cn } from '../utils/cn';
import { MODEL_CATALOG, PROVIDER_INFO } from '../utils/constants/api';
import { ProviderIcon } from '../components/ui/ProviderIcon';

type SettingsTab = 'profile' | 'apikeys' | 'models';

const TABS: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
  { id: 'profile', label: 'profile', icon: <User className="w-4 h-4" /> },
  { id: 'apikeys', label: 'api_keys', icon: <Key className="w-4 h-4" /> },
  { id: 'models', label: 'models', icon: <Cpu className="w-4 h-4" /> },
];

const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

  const handleLogout = useCallback(async () => {
    await logout();
  }, [logout]);

  return (
    <main className="max-w-4xl mx-auto px-6 py-8">
      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-forge-card border border-white/[0.06] rounded-xl mb-8">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center font-mono',
              activeTab === tab.id
                ? 'bg-terminal-green/10 text-terminal-green border border-terminal-green/20'
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.03]'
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
  );
};

// Profile Tab
interface ProfileTabProps {
  user: { uid: string; email: string | null; displayName: string | null; photoURL: string | null } | null;
  onLogout: () => void;
}

const ProfileTab: React.FC<ProfileTabProps> = ({ user, onLogout }) => (
  <div className="space-y-6">
    <div className="bg-forge-card border border-white/[0.06] rounded-2xl p-6">
      <h3 className="text-lg font-semibold mb-6 font-display">Account</h3>
      <div className="flex items-center gap-5 mb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-terminal-green to-terminal-cyan flex items-center justify-center text-2xl font-bold shadow-lg shadow-terminal-green/20 text-forge-bg">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            user?.displayName?.[0] || user?.email?.[0] || '?'
          )}
        </div>
        <div>
          <p className="text-white font-semibold text-lg font-display">{user?.displayName || 'Anonymous'}</p>
          <p className="text-zinc-500 text-sm font-mono">{user?.email || 'no email'}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1.5 font-mono">display_name</label>
          <input
            type="text"
            value={user?.displayName || ''}
            disabled
            className="w-full px-4 py-3 bg-forge-input border border-white/[0.06] rounded-xl text-zinc-400 text-sm cursor-not-allowed font-mono"
          />
          <p className="text-xs text-zinc-600 mt-1 font-mono">
            // managed through your authentication provider
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-1.5 font-mono">email</label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="w-full px-4 py-3 bg-forge-input border border-white/[0.06] rounded-xl text-zinc-400 text-sm cursor-not-allowed font-mono"
          />
        </div>
      </div>
    </div>

    <div className="bg-forge-card border border-white/[0.06] rounded-2xl p-6">
      <h3 className="text-lg font-semibold mb-4 font-display">Session</h3>
      <button
        onClick={onLogout}
        className="flex items-center gap-2 px-5 py-2.5 bg-terminal-red/10 hover:bg-terminal-red/20 border border-terminal-red/20 text-terminal-red rounded-xl text-sm font-medium transition-all font-mono"
      >
        <LogOut className="w-4 h-4" />
        sign_out
      </button>
    </div>
  </div>
);

// API Keys Tab
const ApiKeysTab: React.FC = () => {
  const apiKeys = useAppStore((s) => s.apiKeys);
  const setApiKey = useAppStore((s) => s.setApiKey);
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
      <div className="bg-forge-card border border-white/[0.06] rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-2 font-display">API Keys</h3>
        <p className="text-zinc-500 text-sm mb-6 font-mono">
          // keys are stored locally and never sent to our servers
        </p>

        <div className="space-y-5">
          {providers.map(([id, info]) => (
            <ApiKeyInput
              key={id}
              providerId={id}
              label={info.name}
              iconId={info.iconId}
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
  iconId: string;
  placeholder: string;
  value: string;
  isVisible: boolean;
  isSaved: boolean;
  onToggleVisibility: () => void;
  onSave: (value: string) => void;
}

const ApiKeyInput: React.FC<ApiKeyInputProps> = ({
  providerId,
  label,
  iconId,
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
      <label className="flex items-center gap-2 text-sm font-medium text-zinc-300 mb-2 font-mono">
        <ProviderIcon providerId={iconId} size={16} />
        {label}
        {isSaved && (
          <span className="flex items-center gap-1 text-terminal-green text-xs font-normal">
            <Check className="w-3 h-3" />
            saved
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
          className="w-full px-4 py-3 pr-20 bg-forge-input border border-white/[0.06] rounded-xl text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-terminal-green/30 focus:ring-1 focus:ring-terminal-green/20 transition-all font-mono"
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
            className="p-1.5 text-zinc-500 hover:text-terminal-green transition-colors"
          >
            <Save className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Model Preferences Tab
const ModelPreferencesTab: React.FC = () => {
  const selectedProviderId = useAppStore((s) => s.selectedProviderId);
  const selectedModelId = useAppStore((s) => s.selectedModelId);
  const setSelectedProvider = useAppStore((s) => s.setSelectedProvider);
  const apiKeys = useAppStore((s) => s.apiKeys);

  const currentModels = MODEL_CATALOG[selectedProviderId] || [];

  return (
    <div className="space-y-6">
      <div className="bg-forge-card border border-white/[0.06] rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-2 font-display">Default Provider</h3>
        <p className="text-zinc-500 text-sm mb-5 font-mono">
          // providers without an API key will be unavailable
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
                    ? 'bg-terminal-green/10 border-terminal-green/30 ring-1 ring-terminal-green/20'
                    : hasKey
                      ? 'bg-forge-surface border-white/[0.06] hover:border-terminal-green/20'
                      : 'bg-forge-surface border-white/[0.04] opacity-50 cursor-not-allowed'
                )}
              >
                <ProviderIcon providerId={info.iconId} size={24} />
                <div className="flex-1">
                  <p className={cn('text-sm font-medium font-display', isSelected ? 'text-terminal-green' : 'text-zinc-300')}>
                    {info.name}
                  </p>
                  <p className="text-xs text-zinc-500 font-mono">
                    {hasKey ? `${(MODEL_CATALOG[id] || []).length} models` : 'api key required'}
                  </p>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-terminal-green flex items-center justify-center">
                    <Check className="w-3 h-3 text-forge-bg" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-forge-card border border-white/[0.06] rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-2 font-display">Model Selection</h3>
        <p className="text-zinc-500 text-sm mb-5 font-mono">
          // choose a model for the selected provider
        </p>

        <div className="space-y-2">
          {currentModels.map((model) => (
            <button
              key={model.id}
              onClick={() => setSelectedProvider(selectedProviderId, model.id)}
              className={cn(
                'w-full flex items-center justify-between p-4 rounded-xl border transition-all text-left',
                selectedModelId === model.id
                  ? 'bg-terminal-green/10 border-terminal-green/30 ring-1 ring-terminal-green/20'
                  : 'bg-forge-surface border-white/[0.06] hover:border-terminal-green/20'
              )}
            >
              <div>
                <p className={cn('text-sm font-medium font-display', selectedModelId === model.id ? 'text-terminal-green' : 'text-zinc-300')}>
                  {model.name}
                </p>
                <p className="text-xs text-zinc-500 mt-0.5 font-mono">
                  {model.contextWindow >= 1000000
                    ? `${(model.contextWindow / 1000000).toFixed(0)}M tokens`
                    : `${(model.contextWindow / 1000).toFixed(0)}K tokens`}
                  {model.supportsVision && ' // vision'}
                  {model.supportsStreaming && ' // streaming'}
                </p>
              </div>
              {selectedModelId === model.id && (
                <div className="w-5 h-5 rounded-full bg-terminal-green flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-forge-bg" />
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
