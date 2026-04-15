import React from 'react';
import { cn } from '../../utils/cn';

interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline';
  /** `soft` drops neon halos for calmer UI (e.g. marketing landing). */
  glowStyle?: 'default' | 'soft';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const GlowButton: React.FC<GlowButtonProps> = ({
  children,
  variant = 'primary',
  glowStyle = 'default',
  size = 'md',
  className,
  ...props
}) => {
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };

  const variants = {
    primary: cn(
      glowStyle === 'soft'
        ? cn(
            'bg-terminal-green text-forge-bg font-bold border border-white/10',
            'shadow-none hover:brightness-[1.06]',
            'active:scale-[0.98]',
          )
        : cn(
            'bg-terminal-green text-forge-bg font-bold',
            'shadow-[0_0_20px_rgba(0,255,136,0.3)]',
            'hover:shadow-[0_0_30px_rgba(0,255,136,0.5)]',
            'hover:bg-[#33ff9f]',
            'active:scale-[0.98]',
          ),
    ),
    outline: cn(
      glowStyle === 'soft'
        ? cn(
            'bg-white/[0.04] border border-white/[0.12] text-zinc-200 font-semibold',
            'hover:bg-white/[0.08] hover:border-white/20',
            'active:scale-[0.98]',
          )
        : cn(
            'bg-transparent border border-terminal-green/30 text-terminal-green font-semibold',
            'hover:bg-terminal-green/10 hover:border-terminal-green/50',
            'active:scale-[0.98]',
          ),
    ),
  };

  return (
    <button
      className={cn(
        'relative inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-200',
        sizes[size],
        variants[variant],
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
