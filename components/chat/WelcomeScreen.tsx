import React from 'react';
import { EmptyState } from '../ui/EmptyState';
import { SUGGESTIONS } from '../../utils/constants';

interface WelcomeScreenProps {
  onSelectSuggestion: (prompt: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSelectSuggestion }) => {
  return (
    <div className="h-full flex items-center justify-center">
      <EmptyState
        variant="chat"
        title="Software Architect Agent"
        description="Deep technical discovery for production systems. I'll interrogate your vision to build a flawless blueprint."
        className="animate-in fade-in zoom-in-95 duration-700"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl mx-auto mt-8">
          {SUGGESTIONS.map((s, idx) => (
            <SuggestionCard
              key={idx}
              icon={s.icon}
              label={s.label}
              onClick={() => onSelectSuggestion(s.prompt)}
            />
          ))}
        </div>
      </EmptyState>
    </div>
  );
};

interface SuggestionCardProps {
  icon: string;
  label: string;
  onClick: () => void;
}

const SuggestionCard: React.FC<SuggestionCardProps> = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-5 p-5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-left transition-all group"
  >
    <span className="text-3xl bg-zinc-800 p-2 rounded-xl group-hover:scale-110 transition-transform">
      {icon}
    </span>
    <div>
      <span className="block text-sm font-bold text-white mb-0.5">{label}</span>
      <span className="block text-[11px] text-zinc-500 font-medium">
        Click to begin discovery
      </span>
    </div>
  </button>
);
