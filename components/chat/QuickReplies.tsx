import React, { useMemo } from 'react';
import type { ConversationPhase } from '../../types';

interface QuickRepliesProps {
  currentPhase: ConversationPhase;
  questionCount: number;
  onSelect: (reply: string) => void;
}

export const QuickReplies: React.FC<QuickRepliesProps> = ({
  currentPhase,
  questionCount,
  onSelect,
}) => {
  const replies = useMemo(() => {
    if (currentPhase === 'discovery') {
      if (questionCount >= 8) {
        return [
          'Synthesize PRD now',
          'Ask one more technical question',
          'Summarize discovery so far',
        ];
      }
      return [
        'Skip to draft PRD',
        'Next discovery question',
        'More focus on security',
      ];
    }
    return [
      'Add mermaid diagrams',
      'Expand API details',
      'Generate testing plan',
      'Export as Markdown',
    ];
  }, [currentPhase, questionCount]);

  return (
    <div className="flex flex-wrap gap-2 mb-4 animate-in fade-in slide-in-from-bottom-2 duration-500 overflow-x-auto no-scrollbar pb-2">
      {replies.map((reply, i) => (
        <button
          key={i}
          onClick={() => onSelect(reply)}
          className="px-4 py-2 bg-white/[0.03] hover:bg-terminal-green/10 border border-white/[0.06] hover:border-terminal-green/30 rounded-full text-xs font-bold text-zinc-400 hover:text-terminal-green transition-all whitespace-nowrap font-mono"
        >
          {reply}
        </button>
      ))}
    </div>
  );
};
