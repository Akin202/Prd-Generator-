import React from 'react';
import { cn } from '../../utils/cn';

interface GridPatternProps {
  className?: string;
  dotSize?: number;
  gap?: number;
  dotColor?: string;
  fade?: boolean;
}

export const GridPattern: React.FC<GridPatternProps> = ({
  className,
  dotSize = 1,
  gap = 24,
  dotColor = 'rgba(0, 255, 136, 0.08)',
  fade = true,
}) => {
  return (
    <div
      className={cn('absolute inset-0 pointer-events-none', className)}
      style={{
        backgroundImage: `radial-gradient(circle, ${dotColor} ${dotSize}px, transparent ${dotSize}px)`,
        backgroundSize: `${gap}px ${gap}px`,
        ...(fade ? {
          maskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, black 40%, transparent 100%)',
        } : {}),
      }}
    />
  );
};
