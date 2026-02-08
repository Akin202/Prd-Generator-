import React from 'react';
import { cn } from '../../utils/cn';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
};

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'md', 
  className 
}) => (
  <svg 
    className={cn('animate-spin text-current', sizes[size], className)} 
    fill="none" 
    viewBox="0 0 24 24"
  >
    <circle 
      className="opacity-25" 
      cx="12" 
      cy="12" 
      r="10" 
      stroke="currentColor" 
      strokeWidth="4" 
    />
    <path 
      className="opacity-75" 
      fill="currentColor" 
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" 
    />
  </svg>
);

// Typing indicator dots animation
export const TypingIndicator: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('flex gap-2', className)}>
    <div className="w-2 h-2 bg-terminal-green/50 rounded-full animate-bounce" />
    <div className="w-2 h-2 bg-terminal-green/50 rounded-full animate-bounce [animation-delay:0.2s]" />
    <div className="w-2 h-2 bg-terminal-green/50 rounded-full animate-bounce [animation-delay:0.4s]" />
  </div>
);

// Transcription loading indicator
export const TranscriptionIndicator: React.FC = () => (
  <div className="flex items-center gap-3 px-6 py-2.5 bg-terminal-green/10 border border-terminal-green/20 rounded-full w-fit mx-auto shadow-lg shadow-terminal-green/5 animate-in slide-in-from-bottom-2">
    <div className="flex gap-1">
      <div className="w-1.5 h-1.5 bg-terminal-green rounded-full animate-bounce [animation-duration:1s]" />
      <div className="w-1.5 h-1.5 bg-terminal-green rounded-full animate-bounce [animation-duration:1s] [animation-delay:0.2s]" />
      <div className="w-1.5 h-1.5 bg-terminal-green rounded-full animate-bounce [animation-duration:1s] [animation-delay:0.4s]" />
    </div>
    <span className="text-[11px] font-bold text-terminal-green uppercase tracking-widest font-mono">
      Processing Transcription...
    </span>
  </div>
);
