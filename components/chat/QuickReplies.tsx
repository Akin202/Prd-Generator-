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
          className="px-4 py-2 bg-white/5 hover:bg-indigo-600/20 border border-white/10 hover:border-indigo-500/50 rounded-full text-xs font-bold text-zinc-300 hover:text-indigo-400 transition-all whitespace-nowrap"
        >
          {reply}
        </button>
      ))}
    </div>
  );
};
