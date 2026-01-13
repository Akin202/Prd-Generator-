
import React, { useState, useRef, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message, Role } from '../types';
import { Button } from './Button';
import { Attachment, ConversationPhase } from '../services/geminiService';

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

const SUGGESTIONS = [
  { icon: '🛡️', label: 'FinTech App', prompt: 'I want to build a highly secure FinTech app. Let\'s start with the core value proposition.' },
  { icon: '☁️', label: 'Cloud SaaS', prompt: 'Help me plan a cloud-native SaaS tool. I want a deep dive into architecture.' },
  { icon: '🔌', label: 'API-First', prompt: 'I am building an API-first platform for e-commerce developers.' },
  { icon: '🚀', label: 'Real-time App', prompt: 'Plan a real-time collaboration tool using WebSockets.' },
];

const SUPPORTED_INLINE_MIMES = [
  'image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif',
  'application/pdf'
];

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
  const [pendingAttachments, setPendingAttachments] = useState<{file: File, base64?: string, content?: string}[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isEmpty = messages.length === 0 || (messages.length === 1 && messages[0].role === Role.AGENT && messages[0].content.includes("Architect Pro"));

  const quickReplies = useMemo(() => {
    if (currentPhase === 'discovery') {
      if (questionCount >= 8) return ['Synthesize PRD now', 'Ask one more technical question', 'Summarize discovery so far'];
      return ['Skip to draft PRD', 'Next discovery question', 'More focus on security'];
    }
    return ['Add mermaid diagrams', 'Expand API details', 'Generate testing plan', 'Export as Markdown'];
  }, [currentPhase, questionCount]);

  // Handle textarea height whenever input changes
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, 240);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [input]);

  const handleSubmit = async (e?: React.FormEvent, customInput?: string) => {
    e?.preventDefault();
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
      setPendingAttachments([]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    for (const file of files) {
      const isText = file.type.startsWith('text/') || 
                     file.name.endsWith('.md') || 
                     file.name.endsWith('.json') || 
                     file.name.endsWith('.ts') || 
                     file.name.endsWith('.js');
      
      const isSupportedBinary = SUPPORTED_INLINE_MIMES.includes(file.type);

      if (isText) {
        const text = await file.text();
        setPendingAttachments(prev => [...prev, { file, content: text }]);
      } else if (isSupportedBinary) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPendingAttachments(prev => [...prev, { file, base64: reader.result as string }]);
        };
        reader.readAsDataURL(file);
      } else {
        try {
          const text = await file.text();
          setPendingAttachments(prev => [...prev, { file, content: text }]);
        } catch {
          alert(`File type ${file.type || 'unknown'} is not supported for upload.`);
        }
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleRecording = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];
        
        recorder.ondataavailable = (e: any) => {
          if (e.data && e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        recorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          setIsTranscribing(true);
          const transcript = await onTranscribeAudio(audioBlob);
          if (transcript) setInput(prev => (prev ? prev + ' ' : '') + transcript);
          setIsTranscribing(false);
          stream.getTracks().forEach(t => t.stop());
        };
        
        recorder.start();
        setIsRecording(true);
      } catch (err) { 
        console.error("Mic access failed", err);
      }
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] relative overflow-hidden">
      {/* Dynamic Navigation Header */}
      <div className="flex flex-col shrink-0 border-b border-white/5 bg-[#1e1e1e]/80 backdrop-blur-xl z-30">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <button onClick={onToggleSidebar} className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" /></svg>
            </button>
            <div className="flex flex-col">
              <span className="text-white font-semibold text-base">Architect Pro</span>
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${currentPhase === 'discovery' ? 'bg-indigo-500 animate-pulse' : 'bg-green-500'}`}></div>
                <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-widest">
                  {currentPhase === 'discovery' ? `Consultation Phase: Q${questionCount}/10` : 'Technical Synthesis'}
                </span>
              </div>
            </div>
          </div>
          <button 
            onClick={onTogglePrd}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              isPrdOpen 
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' 
                : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-500'
            }`}
          >
            {isPrdOpen ? 'VIEW BLUEPRINT' : 'OPEN PRD PANEL'}
          </button>
        </div>
        
        <div className="h-0.5 w-full bg-white/5 relative">
          <div 
            className="absolute top-0 left-0 h-full bg-indigo-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
            style={{ width: `${currentPhase === 'discovery' ? (questionCount / 10) * 100 : 100}%` }}
          ></div>
        </div>
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto no-scrollbar pt-6 pb-40" ref={scrollRef}>
        <div className={`mx-auto w-full max-w-3xl px-6 flex flex-col ${isEmpty ? 'h-full justify-center' : ''}`}>
          
          {isEmpty ? (
            <div className="text-center animate-in fade-in zoom-in-95 duration-700">
              <div className="inline-flex items-center justify-center p-5 bg-indigo-600/10 border border-indigo-500/20 rounded-3xl mb-8">
                <svg className="w-12 h-12 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
              </div>
              <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">Software Architect Agent</h1>
              <p className="text-zinc-400 mb-12 text-lg max-w-lg mx-auto leading-relaxed font-light">
                Deep technical discovery for production systems. I'll interrogate your vision to build a flawless blueprint.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl mx-auto">
                {SUGGESTIONS.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSubmit(undefined, s.prompt)}
                    className="flex items-center gap-5 p-5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-left transition-all group"
                  >
                    <span className="text-3xl bg-zinc-800 p-2 rounded-xl group-hover:scale-110 transition-transform">{s.icon}</span>
                    <div>
                      <span className="block text-sm font-bold text-white mb-0.5">{s.label}</span>
                      <span className="block text-[11px] text-zinc-500 font-medium">Click to begin discovery</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.role === Role.USER ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2 duration-300 w-full`}>
                  {msg.role === Role.USER ? (
                    <div className="bg-indigo-600 text-white px-5 py-3.5 rounded-2xl rounded-tr-none text-[15px] shadow-lg shadow-indigo-600/10 max-w-[90%] whitespace-pre-wrap break-words leading-relaxed overflow-hidden">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="flex gap-5 w-full">
                      <div className="w-10 h-10 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 shadow-lg">
                        <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[16px] leading-relaxed text-zinc-100 markdown-chat prose prose-invert max-w-none break-words">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-5 items-center">
                  <div className="w-10 h-10 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 animate-pulse"></div>
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Persistent Input Bar */}
      <div className="absolute bottom-0 w-full bg-gradient-to-t from-[#1e1e1e] via-[#1e1e1e] to-transparent pt-20 pb-8 px-6 z-40">
        <div className="mx-auto w-full max-w-3xl">
          
          {!isEmpty && !isLoading && (
            <div className="flex flex-wrap gap-2 mb-4 animate-in fade-in slide-in-from-bottom-2 duration-500 overflow-x-auto no-scrollbar pb-2">
              {quickReplies.map((reply, i) => (
                <button
                  key={i}
                  onClick={() => handleSubmit(undefined, reply)}
                  className="px-4 py-2 bg-white/5 hover:bg-indigo-600/20 border border-white/10 hover:border-indigo-500/50 rounded-full text-xs font-bold text-zinc-300 hover:text-indigo-400 transition-all whitespace-nowrap"
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-3">
            {isTranscribing && (
              <div className="flex items-center gap-3 px-6 py-2.5 bg-indigo-600/10 border border-indigo-500/20 rounded-full w-fit mx-auto shadow-lg shadow-indigo-600/5 animate-in slide-in-from-bottom-2">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:1s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:1s] [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:1s] [animation-delay:0.4s]"></div>
                </div>
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-widest">Processing Transcription...</span>
              </div>
            )}
            
            <form 
              onSubmit={handleSubmit}
              className="relative bg-zinc-800/80 backdrop-blur-xl rounded-[32px] border border-white/10 focus-within:border-indigo-500/50 transition-all p-2 shadow-2xl overflow-hidden flex flex-col"
            >
              {pendingAttachments.length > 0 && (
                <div className="flex gap-3 p-3 overflow-x-auto border-b border-white/5 mb-2 no-scrollbar">
                  {pendingAttachments.map((att, i) => (
                    <div key={i} className="relative group shrink-0">
                      <div className="w-16 h-16 bg-zinc-900 rounded-2xl overflow-hidden border border-white/5 flex items-center justify-center text-[10px] text-zinc-500 shadow-md">
                        {att.file.type.startsWith('image/') ? (
                          <img src={att.base64} className="w-full h-full object-cover" alt="Attachment" />
                        ) : (
                          <span className="font-black uppercase tracking-tighter text-indigo-400">{att.file.name.split('.').pop()}</span>
                        )}
                      </div>
                      <button 
                        type="button"
                        onClick={() => setPendingAttachments(p => p.filter((_, idx) => idx !== i))}
                        className="absolute -top-2 -right-2 bg-zinc-900 text-white hover:text-red-400 rounded-full p-1.5 border border-white/10 transition-colors shadow-lg"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-end gap-2 px-2 relative min-h-[52px]">
                <button 
                  type="button" 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-4 text-zinc-400 hover:text-white transition-all rounded-full hover:bg-white/5 shrink-0"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                </button>

                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  placeholder={currentPhase === 'discovery' ? `Describe your project...` : "Deepen the blueprint..."}
                  className="flex-1 bg-transparent border-none text-[16px] py-4 text-white focus:ring-0 resize-none placeholder-zinc-500 min-h-[48px] max-h-60 scrollbar-hide font-medium leading-relaxed break-words overflow-y-auto"
                  rows={1}
                />

                <div className="flex items-center gap-2 pb-2 pr-1 shrink-0">
                  <button 
                    type="button" 
                    onClick={toggleRecording}
                    className={`relative p-3.5 transition-all rounded-full group ${
                      isRecording 
                        ? 'text-red-500 bg-red-500/15 scale-110 shadow-[0_0_25px_rgba(239,68,68,0.4)]' 
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {isRecording && (
                      <span className="absolute inset-0 rounded-full animate-ping bg-red-500/20 opacity-75"></span>
                    )}
                    <svg className={`w-6 h-6 ${isRecording ? 'animate-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                    {isRecording && (
                      <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[11px] px-4 py-2 rounded-2xl font-black uppercase tracking-widest whitespace-nowrap shadow-2xl animate-in zoom-in-95 fade-in">
                        Recording...
                      </div>
                    )}
                  </button>
                  <button 
                    type="submit"
                    disabled={(!input.trim() && pendingAttachments.length === 0) || isLoading || isTranscribing}
                    className={`p-3.5 rounded-full transition-all ${
                      (input.trim() || pendingAttachments.length > 0) && !isLoading && !isTranscribing
                        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30 hover:scale-105 active:scale-95' 
                        : 'bg-zinc-700/50 text-zinc-500'
                    }`}
                  >
                    {isLoading ? (
                      <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
          <div className="mt-5 text-center text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] opacity-50">
            Architect Pro • Neural Discovery V3.2
          </div>
        </div>
      </div>
      <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileChange} />
    </div>
  );
};
