import React from 'react';
import { cn } from '../../utils/cn';
import { LightningIcon } from './Icons';

interface AvatarProps {
  variant?: 'agent' | 'user' | 'project';
  size?: 'sm' | 'md' | 'lg';
  letter?: string;
  className?: string;
  isAnimating?: boolean;
}

const sizes = {
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-10 h-10 rounded-2xl',
  lg: 'w-12 h-12 rounded-2xl',
};

const iconSizes = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-7 h-7',
};

export const Avatar: React.FC<AvatarProps> = ({ 
  variant = 'agent', 
  size = 'md', 
  letter,
  className,
  isAnimating = false 
}) => {
  if (variant === 'project' && letter) {
    return (
      <div className={cn(
        sizes[size],
        'bg-terminal-green/10 text-terminal-green flex items-center justify-center shrink-0 font-semibold text-sm font-mono',
        className
      )}>
        {letter.toUpperCase()}
      </div>
    );
  }

  if (variant === 'user') {
    return (
      <div className={cn(
        sizes[size],
        'bg-terminal-cyan/20 flex items-center justify-center shrink-0',
        className
      )}>
        <svg className={iconSizes[size]} fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
        </svg>
      </div>
    );
  }

  // Agent avatar
  return (
    <div className={cn(
      sizes[size],
      'bg-forge-card border border-white/[0.06] flex items-center justify-center shrink-0 shadow-lg',
      isAnimating && 'animate-pulse',
      className
    )}>
      <LightningIcon className={cn(iconSizes[size], 'text-terminal-green')} />
    </div>
  );
};
