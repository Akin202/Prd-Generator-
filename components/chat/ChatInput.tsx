import React, { useRef, useEffect, useCallback } from 'react';
import { cn } from '../../utils/cn';
import { PlusIcon, MicrophoneIcon, ArrowUpIcon, XIcon, SpinnerIcon } from '../ui/Icons';
import { TranscriptionIndicator } from '../ui/LoadingSpinner';
import { PendingAttachment } from '../../hooks/useFileUpload';
import type { ConversationPhase } from '../../types';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  isTranscribing: boolean;
  isRecording: boolean;
  onToggleRecording: () => void;
  onTriggerFileSelect: () => void;
  pendingAttachments: PendingAttachment[];
  onRemoveAttachment: (index: number) => void;
  currentPhase: ConversationPhase;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSubmit,
  isLoading,
  isTranscribing,
  isRecording,
  onToggleRecording,
  onTriggerFileSelect,
  pendingAttachments,
  onRemoveAttachment,
  currentPhase,
  disabled = false,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, 240);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [value]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  }, [onSubmit]);

  const canSubmit = (value.trim() || pendingAttachments.length > 0) && !isLoading && !isTranscribing && !disabled;
  const placeholder = currentPhase === 'discovery' 
    ? 'Describe your project...' 
    : 'Deepen the blueprint...';

  return (
    <div className="flex flex-col gap-3">
      {isTranscribing && <TranscriptionIndicator />}
      
      <form 
        onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
        className="relative bg-forge-card/90 backdrop-blur-xl rounded-[32px] border border-white/[0.06] focus-within:border-terminal-green/40 focus-within:ring-1 focus-within:ring-terminal-green/20 focus-within:shadow-[0_0_20px_rgba(0,255,136,0.1)] transition-all p-2 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Attachment Preview */}
        {pendingAttachments.length > 0 && (
          <AttachmentPreview 
            attachments={pendingAttachments} 
            onRemove={onRemoveAttachment} 
          />
        )}

        <div className="flex items-end gap-2 px-2 relative min-h-[52px]">
          {/* Add File Button */}
          <button 
            type="button" 
            onClick={onTriggerFileSelect}
            className="p-4 text-zinc-400 hover:text-white transition-all rounded-full hover:bg-white/5 shrink-0 active:scale-95"
            title="Attach files"
          >
            <PlusIcon className="w-5 h-5" />
          </button>

          {/* Text Input */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 bg-transparent border-none text-[16px] py-4 text-white focus:ring-0 focus:outline-none resize-none placeholder-zinc-500 min-h-[48px] max-h-60 scrollbar-hide font-medium leading-relaxed break-words overflow-y-auto"
            rows={1}
          />

          <div className="flex items-center gap-2 pb-2 pr-1 shrink-0">
            {/* Recording Button */}
            <RecordingButton 
              isRecording={isRecording} 
              onClick={onToggleRecording} 
            />
            
            {/* Submit Button */}
            <button 
              type="submit"
              disabled={!canSubmit}
              className={cn(
                'p-3.5 rounded-full transition-all',
                canSubmit
                  ? 'bg-terminal-green text-forge-bg shadow-xl shadow-terminal-green/30 hover:scale-105 active:scale-95' 
                  : 'bg-forge-elevated text-zinc-600'
              )}
            >
              {isLoading ? (
                <SpinnerIcon className="w-6 h-6" />
              ) : (
                <ArrowUpIcon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

// Sub-components
interface AttachmentPreviewProps {
  attachments: PendingAttachment[];
  onRemove: (index: number) => void;
}

const AttachmentPreview: React.FC<AttachmentPreviewProps> = ({ attachments, onRemove }) => (
    <div className="flex gap-3 p-3 overflow-x-auto border-b border-white/[0.04] mb-2 no-scrollbar">
    {attachments.map((att, i) => (
      <div key={i} className="relative group shrink-0">
        <div className="w-16 h-16 bg-forge-bg rounded-2xl overflow-hidden border border-white/[0.06] flex items-center justify-center text-[10px] text-zinc-500 shadow-md">
          {att.file.type.startsWith('image/') && att.base64 ? (
            <img src={att.base64} className="w-full h-full object-cover" alt="Attachment" />
          ) : (
            <span className="font-black uppercase tracking-tighter text-terminal-green font-mono">
              {att.file.name.split('.').pop()}
            </span>
          )}
        </div>
        <button 
          type="button"
          onClick={() => onRemove(i)}
          className="absolute -top-2 -right-2 bg-forge-card text-white hover:text-terminal-red rounded-full p-1.5 border border-white/[0.08] transition-colors shadow-lg"
        >
          <XIcon className="w-3 h-3" />
        </button>
      </div>
    ))}
  </div>
);

interface RecordingButtonProps {
  isRecording: boolean;
  onClick: () => void;
}

const RecordingButton: React.FC<RecordingButtonProps> = ({ isRecording, onClick }) => (
  <button 
    type="button" 
    onClick={onClick}
    className={cn(
      'relative p-3.5 transition-all rounded-full group',
      isRecording 
        ? 'text-red-500 bg-red-500/15 scale-110 shadow-[0_0_25px_rgba(239,68,68,0.4)]' 
        : 'text-zinc-400 hover:text-white hover:bg-white/5'
    )}
  >
    {isRecording && (
      <span className="absolute inset-0 rounded-full animate-ping bg-red-500/20 opacity-75" />
    )}
    <MicrophoneIcon className={cn('w-6 h-6', isRecording && 'animate-pulse')} />
    {isRecording && (
      <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[11px] px-4 py-2 rounded-2xl font-black uppercase tracking-widest whitespace-nowrap shadow-2xl animate-in zoom-in-95 fade-in">
        Recording...
      </div>
    )}
  </button>
);
