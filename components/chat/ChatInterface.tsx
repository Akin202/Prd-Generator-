// 1. React & core libraries
import React, { useState, useCallback, useMemo } from 'react';

// 3. Internal services, stores, hooks
import { useRecording, useFileUpload } from '../../hooks';

// 4. Components
import { ChatHeader } from './ChatHeader';
import { ChatInput } from './ChatInput';
import { MessageList } from './MessageList';
import { QuickReplies } from './QuickReplies';
import { WelcomeScreen } from './WelcomeScreen';
import { ModelSelector } from '../ui/ModelSelector';

// 5. Types
import { Message, Role } from '../../types';
import type { Attachment, ConversationPhase } from '../../types';

// 6. Utils
import { cn } from '../../utils/cn';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (text: string, attachments: Attachment[]) => void;
  onTranscribeAudio: (audioBlob: Blob) => Promise<string>;
  isLoading: boolean;
  onSaveSession: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  isPrdOpen: boolean;
  onTogglePrd: () => void;
  currentPhase?: ConversationPhase;
  questionCount?: number;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  onSendMessage, 
  onTranscribeAudio, 
  isLoading,
  onToggleSidebar,
  isPrdOpen,
  onTogglePrd,
  currentPhase = 'discovery',
  questionCount = 0
}) => {
  const [input, setInput] = useState('');

  // Custom hooks for file upload and recording
  const {
    pendingAttachments,
    fileInputRef,
    handleFileChange,
    removeAttachment,
    clearAttachments,
    triggerFileSelect,
  } = useFileUpload();

  const { 
    isRecording, 
    isTranscribing, 
    toggleRecording 
  } = useRecording({
    onTranscribe: onTranscribeAudio,
    onTranscriptReady: (transcript) => {
      setInput(prev => (prev ? prev + ' ' : '') + transcript);
    },
  });

  // Check if chat is in initial empty state
  const isEmpty = useMemo(() => {
    return messages.length === 0 || 
      (messages.length === 1 && 
       messages[0].role === Role.AGENT && 
       messages[0].content.includes('Architect Pro'));
  }, [messages]);

  // Handle form submission
  const handleSubmit = useCallback(async (customInput?: string) => {
    const textInput = customInput || input;
    
    if ((textInput.trim() || pendingAttachments.length > 0) && !isLoading && !isTranscribing) {
      let finalPrompt = textInput;
      const inlineAttachments: Attachment[] = [];

      for (const att of pendingAttachments) {
        if (att.content) {
          finalPrompt += `\n\n[Content of attached file "${att.file.name}"]:\n${att.content}`;
        } else if (att.base64) {
          inlineAttachments.push({
            inlineData: {
              data: att.base64.split(',')[1],
              mimeType: att.file.type || 'application/octet-stream'
            }
          });
        }
      }

      onSendMessage(finalPrompt, inlineAttachments);
      setInput('');
      clearAttachments();
    }
  }, [input, pendingAttachments, isLoading, isTranscribing, onSendMessage, clearAttachments]);

  return (
    <div className={cn('flex flex-col h-full bg-forge-surface relative overflow-hidden')}>
      {/* Header */}
      <ChatHeader
        currentPhase={currentPhase}
        questionCount={questionCount}
        isPrdOpen={isPrdOpen}
        onToggleSidebar={onToggleSidebar}
        onTogglePrd={onTogglePrd}
      />

      {/* Content Area */}
      {isEmpty ? (
        <WelcomeScreen onSelectSuggestion={(prompt) => handleSubmit(prompt)} />
      ) : (
        <MessageList messages={messages} isLoading={isLoading} />
      )}

      {/* Input Area */}
      <div className="absolute bottom-0 w-full bg-gradient-to-t from-forge-surface via-forge-surface to-transparent pt-20 pb-safe px-6 z-40">
        <div className="mx-auto w-full max-w-3xl">
          {/* Quick Replies */}
          {!isEmpty && !isLoading && (
            <QuickReplies
              currentPhase={currentPhase}
              questionCount={questionCount}
              onSelect={(reply) => handleSubmit(reply)}
            />
          )}

          {/* Chat Input */}
          <ChatInput
            value={input}
            onChange={setInput}
            onSubmit={() => handleSubmit()}
            isLoading={isLoading}
            isTranscribing={isTranscribing}
            isRecording={isRecording}
            onToggleRecording={toggleRecording}
            onTriggerFileSelect={triggerFileSelect}
            pendingAttachments={pendingAttachments}
            onRemoveAttachment={removeAttachment}
            currentPhase={currentPhase}
          />

          {/* Model Selector */}
          <div className="mt-4 flex items-center justify-center">
            <ModelSelector />
          </div>

          {/* Footer Branding */}
          <div className="mt-3 text-center text-[10px] font-bold text-zinc-600 uppercase tracking-[0.3em] opacity-50 font-mono">
            architect pro // terminal forge v3.2
          </div>
        </div>
      </div>

      {/* Hidden file input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        multiple 
        onChange={handleFileChange} 
      />
    </div>
  );
};
