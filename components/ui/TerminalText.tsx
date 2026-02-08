import React from 'react';
import { TypeAnimation } from 'react-type-animation';
import { cn } from '../../utils/cn';

/** Valid speed values for TypeAnimation component (1-99) */
type TypeAnimationSpeed = 1 | 2 | 3 | 4 | 5 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 99;

interface TerminalTextProps {
  /** Array of [string, pauseMs] pairs or just strings */
  sequence: (string | number)[];
  className?: string;
  /** Show the >_ prompt prefix */
  showPrompt?: boolean;
  /** Repeat the animation */
  repeat?: number;
  /** Typing speed in ms (1-99) */
  speed?: TypeAnimationSpeed;
  /** Wrapper element type */
  wrapper?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3';
}

/**
 * Animated terminal-style text with typing effect.
 * Wraps react-type-animation with consistent styling.
 */
export const TerminalText: React.FC<TerminalTextProps> = ({
  sequence,
  className,
  showPrompt = true,
  repeat = Infinity,
  speed = 40,
  wrapper = 'span',
}) => {
  return (
    <div className={cn('flex items-start gap-2 font-mono', className)}>
      {showPrompt && (
        <span className="text-terminal-green/60 select-none shrink-0">&gt;_</span>
      )}
      <TypeAnimation
        sequence={sequence}
        wrapper={wrapper}
        speed={speed}
        repeat={repeat}
        cursor={true}
        className="inline-block text-terminal-green glow-green-text"
      />
    </div>
  );
};

/** Simple blinking cursor for static text */
export const BlinkingCursor: React.FC<{ className?: string }> = ({ className }) => (
  <span className={cn('inline-block w-2 h-5 bg-terminal-green animate-typing-cursor ml-1', className)} />
);
