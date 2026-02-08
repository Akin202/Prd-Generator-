// ============================================================
// ModelSelector — Model selection dropdown at bottom of chat (Cursor-style)
// ============================================================

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Cpu } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { MODEL_CATALOG, PROVIDER_INFO } from '../../utils/constants/api';
import { ProviderIcon } from './ProviderIcon';
import { cn } from '../../utils/cn';

export const ModelSelector: React.FC = () => {
  const { selectedProviderId, selectedModelId, apiKeys, setSelectedProvider } = useAppStore();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Current model display name
  const currentProvider = PROVIDER_INFO[selectedProviderId];
  const currentModels = MODEL_CATALOG[selectedProviderId] || [];
  const currentModel = currentModels.find((m) => m.id === selectedModelId);
  const displayName = currentModel?.name || selectedModelId;

  // Available providers (have API key or are Gemini)
  const availableProviders = Object.entries(PROVIDER_INFO).filter(
    ([id]) => id === 'gemini' || !!apiKeys[id]
  );

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all border backdrop-blur-sm',
          isOpen
            ? 'bg-terminal-green/15 border-terminal-green/30 text-terminal-green shadow-lg shadow-terminal-green/10'
            : 'bg-white/[0.05] border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:border-terminal-green/20 hover:bg-white/[0.08]'
        )}
      >
        <Cpu className="w-3.5 h-3.5 shrink-0" />
        <span className="max-w-[150px] truncate font-medium">{displayName}</span>
        <ChevronDown className={cn('w-3.5 h-3.5 shrink-0 transition-transform duration-200', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-80 bg-forge-card/95 backdrop-blur-xl border border-white/[0.08] rounded-xl shadow-2xl z-50 overflow-hidden ring-1 ring-white/5">
          <div className="max-h-96 overflow-y-auto py-1.5 custom-scrollbar">
            {availableProviders.map(([providerId, providerInfo]) => {
              const models = MODEL_CATALOG[providerId] || [];

              return (
                <div key={providerId}>
                  {/* Provider Header */}
                  <div className="px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500 bg-white/[0.03] flex items-center gap-2 sticky top-0 backdrop-blur-sm border-b border-white/[0.05]">
                    <ProviderIcon providerId={providerId} size={14} />
                    {providerInfo.name}
                  </div>

                  {/* Models */}
                  {models.map((model) => {
                    const isSelected =
                      selectedProviderId === providerId && selectedModelId === model.id;

                    return (
                      <button
                        key={model.id}
                        onClick={() => {
                          setSelectedProvider(providerId, model.id);
                          setIsOpen(false);
                        }}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-3 text-left transition-all group',
                          isSelected
                            ? 'bg-terminal-green/10 text-terminal-green border-l-2 border-terminal-green'
                            : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{model.name}</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5 group-hover:text-zinc-400">
                            {model.contextWindow >= 1000000
                              ? `${(model.contextWindow / 1000000).toFixed(0)}M ctx`
                              : `${(model.contextWindow / 1000).toFixed(0)}K ctx`}
                            {model.supportsVision ? ' · Vision' : ''}
                            {model.supportsStreaming ? ' · Streaming' : ''}
                          </p>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-terminal-green shrink-0 animate-in zoom-in-95" />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
