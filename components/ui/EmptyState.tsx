import React from 'react';
import { cn } from '../../utils/cn';
import { DocumentIcon, ArchitectureIcon } from './Icons';

interface EmptyStateProps {
  variant?: 'chat' | 'prd';
  title: string;
  description: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  variant = 'chat',
  title, 
  description, 
  icon,
  children,
  className 
}) => {
  const defaultIcon = variant === 'prd' ? (
    <DocumentIcon className="w-10 h-10 text-zinc-700" />
  ) : (
    <ArchitectureIcon className="w-12 h-12 text-terminal-green" />
  );

  return (
    <div className={cn(
      'flex flex-col items-center justify-center text-center animate-in fade-in duration-700',
      variant === 'prd' ? 'h-[60vh] text-zinc-600 gap-6' : 'gap-8',
      className
    )}>
      <div className={cn(
        'flex items-center justify-center',
        variant === 'prd' 
          ? 'w-20 h-20 rounded-3xl bg-forge-card border border-forge-elevated shadow-2xl' 
          : 'p-5 bg-terminal-green/10 border border-terminal-green/20 rounded-3xl'
      )}>
        {icon || defaultIcon}
      </div>
      
      <div className="space-y-2">
        <p className={cn(
          'font-medium',
          variant === 'prd' ? 'text-lg text-zinc-400' : 'text-4xl font-bold text-white tracking-tight'
        )}>
          {title}
        </p>
        <p className={cn(
          variant === 'prd' 
            ? 'text-sm max-w-xs text-zinc-500' 
            : 'text-zinc-400 text-lg max-w-lg mx-auto leading-relaxed font-light'
        )}>
          {description}
        </p>
      </div>

      {children}
    </div>
  );
};
