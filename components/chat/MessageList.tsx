import React, { useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message, Role } from '../../types';
import { Avatar, TypingIndicator } from '../ui';
import { cn } from '../../utils/cn';
import '../../styles/markdown.css';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Use a small timeout to ensure DOM has rendered the new content
    const timer = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 50);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto no-scrollbar pt-6 pb-[260px] sm:pb-[300px] lg:pb-[360px]"
    >
      <div className="mx-auto w-full max-w-3xl px-6 space-y-10">
        {messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))}
        
        {isLoading && (
          <div className="flex gap-5 items-center">
            <Avatar variant="agent" isAnimating />
            <TypingIndicator />
          </div>
        )}

        {/* Scroll sentinel — always at the very bottom of the list */}
        <div ref={bottomRef} className="h-1" aria-hidden="true" />
      </div>
    </div>
  );
};

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  return (
    <div className={cn(
      'flex flex-col animate-in slide-in-from-bottom-2 duration-300 w-full',
      isUser ? 'items-end' : 'items-start'
    )}>
      {isUser ? (
        <div className="bg-terminal-cyan/15 border border-terminal-cyan/20 text-white px-5 py-3.5 rounded-2xl rounded-tr-none text-[15px] shadow-lg max-w-[90%] whitespace-pre-wrap break-words leading-relaxed overflow-hidden">
          {message.content}
        </div>
      ) : (
        <div className="flex gap-5 w-full">
          <Avatar variant="agent" />
          <div className="flex-1 min-w-0">
            <div className="text-[16px] leading-relaxed text-zinc-100 markdown-chat prose prose-invert max-w-none break-words">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {message.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
