import React from 'react';
import { Shield, Cloud, Plug, Rocket } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';
import { SpotlightCard } from '../ui/SpotlightCard';
import { SUGGESTIONS } from '../../utils/constants';

/** Map icon string keys to Lucide components */
const ICON_MAP: Record<string, React.ReactNode> = {
  shield: <Shield className="w-5 h-5" />,
  cloud: <Cloud className="w-5 h-5" />,
  plug: <Plug className="w-5 h-5" />,
  rocket: <Rocket className="w-5 h-5" />,
};

interface WelcomeScreenProps {
  onSelectSuggestion: (prompt: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSelectSuggestion }) => {
  return (
    <div className="h-full flex items-center justify-center pb-[200px] sm:pb-[240px] lg:pb-[280px] px-6">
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
              icon={ICON_MAP[s.icon] || s.icon}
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
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

const SuggestionCard: React.FC<SuggestionCardProps> = ({ icon, label, onClick }) => (
  <SpotlightCard className="cursor-pointer" spotlightColor="rgba(0, 255, 136, 0.08)">
    <button
      onClick={onClick}
      className="flex items-center gap-4 p-5 text-left transition-all group w-full"
    >
      <div className="w-10 h-10 rounded-xl bg-terminal-green/10 border border-terminal-green/20 flex items-center justify-center text-terminal-green group-hover:scale-110 group-hover:bg-terminal-green/15 transition-all shrink-0">
        {icon}
      </div>
      <div>
        <span className="block text-sm font-bold text-white mb-0.5 font-display">{label}</span>
        <span className="block text-[11px] text-zinc-600 font-mono">
          {'>'} click to begin discovery
        </span>
      </div>
    </button>
  </SpotlightCard>
);
