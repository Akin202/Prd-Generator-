import React from 'react';
import { cn } from '../../utils/cn';
import { MenuIcon } from '../ui/Icons';
import type { ConversationPhase } from '../../types';
import { DISCOVERY_CONFIG } from '../../utils/constants';

interface ChatHeaderProps {
  currentPhase: ConversationPhase;
  questionCount: number;
  isPrdOpen: boolean;
  onToggleSidebar: () => void;
  onTogglePrd: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  currentPhase,
  questionCount,
  isPrdOpen,
  onToggleSidebar,
  onTogglePrd,
}) => {
  const isDiscovery = currentPhase === 'discovery';
  const progress = isDiscovery 
    ? (questionCount / DISCOVERY_CONFIG.MAX_QUESTIONS) * 100 
    : 100;

  return (
    <div className={cn(
      'flex flex-col shrink-0 border-b border-white/[0.04] bg-forge-surface/90 backdrop-blur-xl z-30'
    )}>
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onToggleSidebar} 
            className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <MenuIcon className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <span className="text-white font-semibold text-base font-display">Architect Pro</span>
            <PhaseIndicator phase={currentPhase} questionCount={questionCount} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <PrdToggleButton isPrdOpen={isPrdOpen} onClick={onTogglePrd} />
        </div>
      </div>
      
      <ProgressBar progress={progress} />
    </div>
  );
};

// Sub-components
interface PhaseIndicatorProps {
  phase: ConversationPhase;
  questionCount: number;
}

const PhaseIndicator: React.FC<PhaseIndicatorProps> = ({ phase, questionCount }) => {
  const isDiscovery = phase === 'discovery';
  
  return (
    <div className="flex items-center gap-2">
      <div className={cn(
        'w-1.5 h-1.5 rounded-full',
        isDiscovery ? 'bg-terminal-green animate-pulse' : 'bg-terminal-cyan'
      )} />
      <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-widest font-mono">
        {isDiscovery 
          ? `discovery: Q${questionCount}/${DISCOVERY_CONFIG.MAX_QUESTIONS}` 
          : 'synthesis'}
      </span>
    </div>
  );
};

interface PrdToggleButtonProps {
  isPrdOpen: boolean;
  onClick: () => void;
}

const PrdToggleButton: React.FC<PrdToggleButtonProps> = ({ isPrdOpen, onClick }) => (
  <button 
    onClick={onClick}
    className={cn(
      'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border',
      isPrdOpen 
        ? 'bg-terminal-green text-forge-bg font-bold shadow-lg shadow-terminal-green/20 border-terminal-green' 
        : 'bg-forge-card border-white/[0.08] text-zinc-400 hover:text-terminal-green hover:border-terminal-green/30'
    )}
  >
    {isPrdOpen ? 'BLUEPRINT' : 'OPEN PRD'}
  </button>
);

interface ProgressBarProps {
  progress: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress }) => (
  <div className="h-0.5 w-full bg-white/[0.04] relative">
    <div 
      className="absolute top-0 left-0 h-full bg-terminal-green transition-all duration-700 ease-out shadow-[0_0_10px_rgba(0,255,136,0.4)]"
      style={{ width: `${progress}%` }}
    />
  </div>
);
