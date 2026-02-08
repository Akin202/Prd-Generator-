import React, { useMemo } from 'react';
import { cn } from '../../utils/cn';

interface ParticleFieldProps {
  className?: string;
  particleCount?: number;
}

/**
 * Lightweight CSS-only floating code symbols.
 * No heavy particle library needed for the ambient effect.
 */
export const ParticleField: React.FC<ParticleFieldProps> = ({
  className,
  particleCount = 20,
}) => {
  const symbols = ['{ }', '< />', '//', '#', '( )', '[ ]', '&&', '=>', '::'];

  const particles = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      symbol: symbols[i % symbols.length],
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDuration: `${15 + Math.random() * 25}s`,
      animationDelay: `${Math.random() * 10}s`,
      fontSize: `${10 + Math.random() * 6}px`,
      opacity: 0.04 + Math.random() * 0.08,
    }));
  }, [particleCount]);

  return (
    <div className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute font-mono text-terminal-green select-none animate-float"
          style={{
            left: p.left,
            top: p.top,
            animationDuration: p.animationDuration,
            animationDelay: p.animationDelay,
            fontSize: p.fontSize,
            opacity: p.opacity,
          }}
        >
          {p.symbol}
        </span>
      ))}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-20px) rotate(5deg); }
          50% { transform: translateY(-10px) rotate(-3deg); }
          75% { transform: translateY(-25px) rotate(2deg); }
        }
      `}</style>
    </div>
  );
};
