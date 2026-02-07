# Architect Pro — Backend Specification

> **Agent Target:** Claude Opus 4.5  
> **Focus Area:** TypeScript Types, State Management, Services, API Logic, Security  
> **Companion Document:** `FRONTEND_SPEC.md` (handled by Gemini 3 Pro)

---

## Quick Context

You are building the **backend/logic layer** of **Architect Pro**, an AI-powered PRD generation tool. This document contains everything you need to implement robust, type-safe business logic.

**Your responsibilities:**
- TypeScript type definitions and interfaces
- Zustand state management store
- Service layer (GeminiService, StorageService, CryptoService, AudioService)
- Prompt engineering and AI interaction
- Error handling and recovery strategies
- IndexedDB persistence with Dexie.js
- Security (API key encryption, input sanitization)

**NOT your responsibility (handled by Frontend Spec):**
- Visual styling and Tailwind classes
- Component JSX structure
- Animations and transitions
- Responsive breakpoints
- Color palette and typography

---

## Table of Contents

1. [TypeScript Type System](#1-typescript-type-system)
2. [State Management (Zustand)](#2-state-management-zustand)
3. [Gemini Service](#3-gemini-service)
4. [Storage Service (Dexie.js)](#4-storage-service-dexiejs)
5. [Crypto Service](#5-crypto-service)
6. [Audio Service](#6-audio-service)
7. [Prompt Engineering](#7-prompt-engineering)
8. [State Machines](#8-state-machines)
9. [Error Handling](#9-error-handling)
10. [Security Implementation](#10-security-implementation)
11. [Testing Specifications](#11-testing-specifications)

---

## 1. TypeScript Type System

### 1.1 Core Types (`types/core.ts`)

```typescript
/**
 * Unique identifier type for all entities
 * Generate with: Math.random().toString(36).substr(2, 9)
 */
export type EntityId = string;

/**
 * ISO 8601 timestamp string
 * Format: "2024-01-15T10:30:00.000Z"
 * Generate with: new Date().toISOString()
 */
export type ISOTimestamp = string;

/**
 * Message sender role
 */
export enum Role {
  USER = 'user',
  AGENT = 'agent',
  SYSTEM = 'system'  // Internal only, not displayed
}

/**
 * Conversation phase in the discovery workflow
 * 
 * Flow: discovery -> synthesis -> refinement -> complete
 */
export type ConversationPhase = 
  | 'discovery'      // Q1-Q10: Active interrogation
  | 'synthesis'      // PRD generation in progress
  | 'refinement'     // Post-PRD iterative edits
  | 'complete';      // Final state, export ready

/**
 * User intent classification (AI-detected)
 */
export type UserIntent = 
  | 'answer'           // Direct response to question
  | 'clarification'    // "What do you mean by...?"
  | 'skip'             // Vague: "I don't know"
  | 'command'          // "Draft now", "Add diagram"
  | 'correction';      // "Actually, change X to Y"

/**
 * PRD sections for tracking completion
 */
export type PRDSection = 
  | 'executive_summary'
  | 'personas'
  | 'requirements'
  | 'architecture'
  | 'api_spec'
  | 'security'
  | 'error_handling'
  | 'testing'
  | 'deployment'
  | 'timeline';
```

### 1.2 Message Types (`types/messages.ts`)

```typescript
import { EntityId, ISOTimestamp, Role, UserIntent } from './core';

/**
 * File/media attachment
 */
export interface Attachment {
  id: EntityId;
  type: 'image' | 'document' | 'code' | 'audio';
  mimeType: string;
  fileName: string;
  /** Base64-encoded data (for images, PDFs) */
  data?: string;
  /** Extracted text content (for code files, text docs) */
  textContent?: string;
  /** File size in bytes */
  size: number;
}

/**
 * Single chat message
 */
export interface Message {
  id: EntityId;
  role: Role;
  content: string;
  timestamp: ISOTimestamp;
  attachments?: Attachment[];
  /** AI-classified intent (USER messages only) */
  intent?: UserIntent;
  /** Did this message trigger PRD generation? */
  triggeredPrdUpdate?: boolean;
  /** Approximate token count for context management */
  tokenCount?: number;
}

/**
 * Gemini API content format
 */
export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export type GeminiPart = 
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

/**
 * Streaming response chunk
 */
export interface StreamChunk {
  text: string;
  isComplete: boolean;
}
```

### 1.3 Project Types (`types/project.ts`)

```typescript
import { EntityId, ISOTimestamp, ConversationPhase, PRDSection } from './core';
import { Message, GeminiContent } from './messages';

/**
 * PRD version snapshot
 */
export interface PRDVersion {
  id: EntityId;
  content: string;
  timestamp: ISOTimestamp;
  trigger: 'synthesis' | 'refinement' | 'manual';
  questionCount: number;
  wordCount: number;
}

/**
 * Project metadata (for sidebar list)
 */
export interface ProjectMetadata {
  id: EntityId;
  name: string;
  createdAt: ISOTimestamp;
  lastModified: ISOTimestamp;
  preview: string;          // First 100 chars of last message
  phase: ConversationPhase;
  versionCount: number;
}

/**
 * Complete project data (IndexedDB storage)
 */
export interface ProjectData {
  id: EntityId;
  
  // Chat State
  messages: Message[];
  geminiHistory: GeminiContent[];
  
  // PRD State  
  currentPRD: string;
  prdVersions: PRDVersion[];
  currentVersionIndex: number;
  
  // Discovery State
  phase: ConversationPhase;
  questionCount: number;
  completedSections: PRDSection[];
  
  // Metadata
  createdAt: ISOTimestamp;
  lastModified: ISOTimestamp;
  
  // Preferences
  preferences: ProjectPreferences;
}

/**
 * Per-project preferences
 */
export interface ProjectPreferences {
  prdStyle: 'technical' | 'executive' | 'hybrid';
  includeDiagrams: boolean;
  audienceLevel: 'developer' | 'pm' | 'stakeholder';
}
```

### 1.4 Application State Types (`types/state.ts`)

```typescript
import { EntityId, ConversationPhase, ISOTimestamp } from './core';
import { Message, Attachment } from './messages';
import { ProjectMetadata, PRDVersion } from './project';

/**
 * Global application state shape
 */
export interface AppState {
  // Project Management
  projects: ProjectMetadata[];
  activeProjectId: EntityId | null;
  
  // Active Session
  messages: Message[];
  currentPRD: string;
  prdVersions: PRDVersion[];
  currentVersionIndex: number;
  phase: ConversationPhase;
  questionCount: number;
  
  // UI State
  isLoading: boolean;
  isSidebarOpen: boolean;
  isPrdPanelOpen: boolean;
  isSettingsOpen: boolean;
  isRecording: boolean;
  isTranscribing: boolean;
  
  // Error State
  error: AppError | null;
}

/**
 * Error type with recovery info
 */
export interface AppError {
  code: ErrorCode;
  message: string;
  timestamp: ISOTimestamp;
  recoverable: boolean;
  context?: Record<string, unknown>;
}

export type ErrorCode = 
  | 'API_KEY_INVALID'
  | 'API_KEY_MISSING'
  | 'API_RATE_LIMIT'
  | 'API_NETWORK_ERROR'
  | 'API_SERVER_ERROR'
  | 'TRANSCRIPTION_FAILED'
  | 'MERMAID_SYNTAX_ERROR'
  | 'STORAGE_QUOTA_EXCEEDED'
  | 'CONTEXT_LIMIT_EXCEEDED'
  | 'ENCRYPTION_FAILED'
  | 'DECRYPTION_FAILED';

/**
 * Store actions interface
 */
export interface AppActions {
  // Project Actions
  createProject: () => Promise<EntityId>;
  loadProject: (id: EntityId) => Promise<void>;
  deleteProject: (id: EntityId) => Promise<void>;
  renameProject: (id: EntityId, name: string) => Promise<void>;
  
  // Message Actions
  sendMessage: (text: string, attachments?: Attachment[]) => Promise<void>;
  
  // PRD Actions
  revertToVersion: (index: number) => void;
  exportPRD: (format: 'md' | 'doc') => void;
  
  // UI Actions
  toggleSidebar: () => void;
  togglePrdPanel: () => void;
  toggleSettings: () => void;
  setError: (error: AppError | null) => void;
  clearError: () => void;
  
  // Audio Actions
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string>;
  
  // Settings Actions
  saveApiKey: (key: string) => Promise<boolean>;
  validateApiKey: (key: string) => Promise<boolean>;
}

export type AppStore = AppState & AppActions;
```

### 1.5 Security Types (`types/security.ts`)

```typescript
/**
 * Encrypted API key storage format
 */
export interface EncryptedKeyData {
  /** AES-GCM ciphertext (Base64) */
  ciphertext: string;
  /** Initialization vector (Base64) */
  iv: string;
  /** PBKDF2 salt (Base64) */
  salt: string;
  /** Schema version for migrations */
  version: 1;
}

/**
 * API key validation result
 */
export interface KeyValidationResult {
  valid: boolean;
  error?: string;
  models?: string[];
}

/**
 * User settings (localStorage)
 */
export interface UserSettings {
  apiKey: EncryptedKeyData | null;
  theme: 'dark' | 'light' | 'system';
  onboardingComplete: boolean;
}
```

---

## 2. State Management (Zustand)

### 2.1 Store Structure

```typescript
// ============================================================
// FILE: store/index.ts
// ============================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { AppStore, AppState, AppError, ErrorCode } from '../types/state';
import { EntityId, ConversationPhase } from '../types/core';
import { Message, Attachment, GeminiContent } from '../types/messages';
import { ProjectMetadata, PRDVersion, ProjectData } from '../types/project';
import { GeminiService } from '../services/geminiService';
import { StorageService } from '../services/storageService';

// Initial state
const initialState: AppState = {
  projects: [],
  activeProjectId: null,
  messages: [],
  currentPRD: '',
  prdVersions: [],
  currentVersionIndex: -1,
  phase: 'discovery',
  questionCount: 0,
  isLoading: false,
  isSidebarOpen: true,
  isPrdPanelOpen: false,
  isSettingsOpen: false,
  isRecording: false,
  isTranscribing: false,
  error: null,
};

// Service instances
const geminiService = new GeminiService();
const storageService = new StorageService();

export const useAppStore = create<AppStore>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      // ==================== PROJECT ACTIONS ====================
      
      createProject: async () => {
        const id = generateId();
        const now = new Date().toISOString();
        
        const metadata: ProjectMetadata = {
          id,
          name: 'New Technical Audit',
          createdAt: now,
          lastModified: now,
          preview: 'Start chatting to build blueprint...',
          phase: 'discovery',
          versionCount: 0,
        };
        
        const projectData: ProjectData = {
          id,
          messages: [createWelcomeMessage()],
          geminiHistory: [],
          currentPRD: '',
          prdVersions: [],
          currentVersionIndex: -1,
          phase: 'discovery',
          questionCount: 0,
          completedSections: [],
          createdAt: now,
          lastModified: now,
          preferences: {
            prdStyle: 'technical',
            includeDiagrams: true,
            audienceLevel: 'developer',
          },
        };
        
        await storageService.saveProject(projectData);
        
        set((state) => {
          state.projects.unshift(metadata);
        });
        
        await get().loadProject(id);
        return id;
      },

      loadProject: async (id: EntityId) => {
        const data = await storageService.getProject(id);
        if (!data) return;
        
        geminiService.setHistory(data.geminiHistory);
        geminiService.setPhase(data.phase);
        geminiService.setQuestionCount(data.questionCount);
        
        set((state) => {
          state.activeProjectId = id;
          state.messages = data.messages;
          state.currentPRD = data.currentPRD;
          state.prdVersions = data.prdVersions;
          state.currentVersionIndex = data.currentVersionIndex;
          state.phase = data.phase;
          state.questionCount = data.questionCount;
          state.isPrdPanelOpen = !!data.currentPRD;
        });
      },

      deleteProject: async (id: EntityId) => {
        await storageService.deleteProject(id);
        
        set((state) => {
          state.projects = state.projects.filter(p => p.id !== id);
          
          if (state.activeProjectId === id) {
            state.activeProjectId = null;
            state.messages = [];
            state.currentPRD = '';
            state.prdVersions = [];
          }
        });
        
        // Load another project if available
        const { projects } = get();
        if (projects.length > 0) {
          await get().loadProject(projects[0].id);
        } else {
          await get().createProject();
        }
      },

      renameProject: async (id: EntityId, name: string) => {
        set((state) => {
          const project = state.projects.find(p => p.id === id);
          if (project) {
            project.name = name;
            project.lastModified = new Date().toISOString();
          }
        });
        
        await saveCurrentProject(get, set);
      },

      // ==================== MESSAGE ACTIONS ====================
      
      sendMessage: async (text: string, attachments: Attachment[] = []) => {
        const { activeProjectId, messages } = get();
        if (!activeProjectId) return;
        
        set((state) => { state.isLoading = true; });
        
        // Create user message
        const userMessage: Message = {
          id: generateId(),
          role: 'user',
          content: text,
          timestamp: new Date().toISOString(),
          attachments: attachments.length > 0 ? attachments : undefined,
        };
        
        // Create placeholder for agent response
        const agentMessage: Message = {
          id: generateId(),
          role: 'agent',
          content: '',
          timestamp: new Date().toISOString(),
        };
        
        set((state) => {
          state.messages.push(userMessage);
          state.messages.push(agentMessage);
        });
        
        try {
          let fullResponse = '';
          const stream = geminiService.sendMessageStream(text, attachments);
          
          for await (const chunk of stream) {
            if (!chunk.isComplete) {
              fullResponse += chunk.text;
              set((state) => {
                const lastMsg = state.messages[state.messages.length - 1];
                if (lastMsg.role === 'agent') {
                  lastMsg.content = fullResponse;
                }
              });
            }
          }
          
          // Extract PRD if present
          const prdMatch = extractPRD(fullResponse);
          
          if (prdMatch) {
            const prdContent = prdMatch.trim();
            const cleanedResponse = fullResponse
              .replace(/\[START_PRD\][\s\S]*?\[END_PRD\]/, 
                "I've synthesized our discovery into this technical blueprint. Review the API specs and architecture in the panel.")
              .trim();
            
            // Create version snapshot
            const newVersion: PRDVersion = {
              id: generateId(),
              content: prdContent,
              timestamp: new Date().toISOString(),
              trigger: 'synthesis',
              questionCount: geminiService.getQuestionCount(),
              wordCount: countWords(prdContent),
            };
            
            set((state) => {
              state.currentPRD = prdContent;
              state.prdVersions.push(newVersion);
              state.currentVersionIndex = state.prdVersions.length - 1;
              state.isPrdPanelOpen = true;
              state.phase = 'refinement';
              
              const lastMsg = state.messages[state.messages.length - 1];
              if (lastMsg.role === 'agent') {
                lastMsg.content = cleanedResponse;
                lastMsg.triggeredPrdUpdate = true;
              }
            });
          }
          
          // Update phase and question count from service
          set((state) => {
            state.phase = geminiService.getPhase();
            state.questionCount = geminiService.getQuestionCount();
          });
          
          await saveCurrentProject(get, set);
          
        } catch (error) {
          const appError = handleApiError(error);
          set((state) => {
            state.error = appError;
            // Remove placeholder message on error
            state.messages = state.messages.slice(0, -1);
          });
        } finally {
          set((state) => { state.isLoading = false; });
        }
      },

      // ==================== PRD ACTIONS ====================
      
      revertToVersion: (index: number) => {
        const { prdVersions } = get();
        if (index < 0 || index >= prdVersions.length) return;
        
        set((state) => {
          state.currentVersionIndex = index;
          state.currentPRD = state.prdVersions[index].content;
        });
      },

      exportPRD: (format: 'md' | 'doc') => {
        const { currentPRD } = get();
        if (!currentPRD) return;
        
        if (format === 'md') {
          downloadMarkdown(currentPRD);
        } else {
          downloadDoc(currentPRD);
        }
      },

      // ==================== UI ACTIONS ====================
      
      toggleSidebar: () => set((state) => { 
        state.isSidebarOpen = !state.isSidebarOpen; 
      }),
      
      togglePrdPanel: () => set((state) => { 
        state.isPrdPanelOpen = !state.isPrdPanelOpen; 
      }),
      
      toggleSettings: () => set((state) => { 
        state.isSettingsOpen = !state.isSettingsOpen; 
      }),
      
      setError: (error: AppError | null) => set((state) => { 
        state.error = error; 
      }),
      
      clearError: () => set((state) => { 
        state.error = null; 
      }),

      // ==================== AUDIO ACTIONS ====================
      
      startRecording: async () => {
        // Implementation delegated to AudioService hook
        set((state) => { state.isRecording = true; });
      },
      
      stopRecording: async () => {
        set((state) => { 
          state.isRecording = false;
          state.isTranscribing = true;
        });
        
        // Actual transcription handled by component with AudioService
        return '';
      },

      // ==================== SETTINGS ACTIONS ====================
      
      saveApiKey: async (key: string) => {
        const isValid = await get().validateApiKey(key);
        if (!isValid) return false;
        
        // Encryption handled by CryptoService
        // Store encrypted key in localStorage
        return true;
      },
      
      validateApiKey: async (key: string) => {
        try {
          const result = await geminiService.validateKey(key);
          return result.valid;
        } catch {
          return false;
        }
      },
    })),
    {
      name: 'architect-pro-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist UI preferences, not session data
        isSidebarOpen: state.isSidebarOpen,
      }),
    }
  )
);

// ==================== HELPER FUNCTIONS ====================

function generateId(): EntityId {
  return Math.random().toString(36).substr(2, 9);
}

function createWelcomeMessage(): Message {
  return {
    id: generateId(),
    role: 'agent',
    content: `Greetings. I'm Architect Pro. I specialize in generating high-fidelity technical PRDs that bridge the gap between product vision and engineering execution.

I will guide you through a strict 10-question discovery process—interrogating your API specifications, security model, infrastructure requirements, and edge case strategies.

Tell me about the system you want to build.`,
    timestamp: new Date().toISOString(),
  };
}

function extractPRD(text: string): string | null {
  const match = /\[START_PRD\]([\s\S]*?)\[END_PRD\]/.exec(text);
  return match ? match[1] : null;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

async function saveCurrentProject(
  get: () => AppStore,
  set: (fn: (state: AppStore) => void) => void
) {
  const state = get();
  if (!state.activeProjectId) return;
  
  const projectData: ProjectData = {
    id: state.activeProjectId,
    messages: state.messages,
    geminiHistory: geminiService.getHistory(),
    currentPRD: state.currentPRD,
    prdVersions: state.prdVersions,
    currentVersionIndex: state.currentVersionIndex,
    phase: state.phase,
    questionCount: state.questionCount,
    completedSections: [],
    createdAt: '', // Preserve from loaded data
    lastModified: new Date().toISOString(),
    preferences: {
      prdStyle: 'technical',
      includeDiagrams: true,
      audienceLevel: 'developer',
    },
  };
  
  await storageService.saveProject(projectData);
  
  // Update project metadata in list
  set((s) => {
    const project = s.projects.find(p => p.id === state.activeProjectId);
    if (project) {
      project.lastModified = projectData.lastModified;
      project.phase = state.phase;
      project.versionCount = state.prdVersions.length;
      
      // Update name from first user message if still default
      if (project.name === 'New Technical Audit') {
        const firstUserMsg = state.messages.find(m => m.role === 'user');
        if (firstUserMsg) {
          project.name = firstUserMsg.content.slice(0, 30) + 
            (firstUserMsg.content.length > 30 ? '...' : '');
        }
      }
    }
  });
}

function downloadMarkdown(content: string) {
  const blob = new Blob([content], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'PROJECT_PRD.md';
  a.click();
  URL.revokeObjectURL(url);
}

function downloadDoc(content: string) {
  const html = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word'>
    <head><meta charset='utf-8'><title>PRD</title></head>
    <body>${markdownToHtml(content)}</body>
    </html>`;
  
  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'PROJECT_PRD.doc';
  a.click();
  URL.revokeObjectURL(url);
}

function markdownToHtml(md: string): string {
  return md
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}

function handleApiError(error: unknown): AppError {
  const now = new Date().toISOString();
  
  if (error instanceof Error) {
    if (error.message.includes('401') || error.message.includes('API key')) {
      return {
        code: 'API_KEY_INVALID',
        message: 'Your API key is invalid. Please check your settings.',
        timestamp: now,
        recoverable: true,
      };
    }
    if (error.message.includes('429')) {
      return {
        code: 'API_RATE_LIMIT',
        message: 'Rate limit exceeded. Please wait a moment.',
        timestamp: now,
        recoverable: true,
      };
    }
    if (error.message.includes('fetch') || error.message.includes('network')) {
      return {
        code: 'API_NETWORK_ERROR',
        message: 'Network error. Check your connection and try again.',
        timestamp: now,
        recoverable: true,
      };
    }
  }
  
  return {
    code: 'API_SERVER_ERROR',
    message: 'An unexpected error occurred. Please try again.',
    timestamp: now,
    recoverable: true,
  };
}
```

---

## 3. Gemini Service

```typescript
// ============================================================
// FILE: services/geminiService.ts
// ============================================================

import { GoogleGenAI, Content, Part } from '@google/genai';
import { ConversationPhase } from '../types/core';
import { Attachment, GeminiContent, StreamChunk } from '../types/messages';
import { KeyValidationResult } from '../types/security';
import { SYSTEM_INSTRUCTION, PHASE_CONTEXTS } from '../constants/prompts';
import { CryptoService } from './cryptoService';

export class GeminiService {
  private history: GeminiContent[] = [];
  private phase: ConversationPhase = 'discovery';
  private questionCount: number = 0;
  
  // Model identifiers
  private readonly REASONING_MODEL = 'gemini-2.0-pro';
  private readonly FAST_MODEL = 'gemini-2.0-flash';
  
  // ==================== STATE MANAGEMENT ====================
  
  getHistory(): GeminiContent[] {
    return [...this.history];
  }
  
  setHistory(history: GeminiContent[]): void {
    this.history = history;
  }
  
  getPhase(): ConversationPhase {
    return this.phase;
  }
  
  setPhase(phase: ConversationPhase): void {
    this.phase = phase;
  }
  
  getQuestionCount(): number {
    return this.questionCount;
  }
  
  setQuestionCount(count: number): void {
    this.questionCount = count;
  }
  
  reset(): void {
    this.history = [];
    this.phase = 'discovery';
    this.questionCount = 0;
  }
  
  // ==================== API KEY MANAGEMENT ====================
  
  private async getApiKey(): Promise<string> {
    const encryptedKey = localStorage.getItem('architect_api_key');
    if (!encryptedKey) {
      throw new Error('API key not configured');
    }
    
    const decrypted = await CryptoService.decrypt(JSON.parse(encryptedKey));
    return decrypted;
  }
  
  async validateKey(key: string): Promise<KeyValidationResult> {
    try {
      const ai = new GoogleGenAI({ apiKey: key });
      
      // Make minimal test request
      await ai.models.generateContent({
        model: this.FAST_MODEL,
        contents: { parts: [{ text: 'Say "OK"' }] },
        config: { maxOutputTokens: 5 },
      });
      
      return { valid: true };
    } catch (error) {
      return { 
        valid: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
  
  // ==================== MESSAGE STREAMING ====================
  
  async *sendMessageStream(
    text: string,
    attachments: Attachment[] = []
  ): AsyncGenerator<StreamChunk> {
    const apiKey = await this.getApiKey();
    const ai = new GoogleGenAI({ apiKey });
    
    // Build user message parts
    const userParts: Part[] = [];
    
    // Add phase context (invisible to user, guides AI)
    const phaseContext = PHASE_CONTEXTS[this.phase](this.questionCount);
    userParts.push({ text: `${phaseContext}\n\n${text}` });
    
    // Add attachments
    for (const att of attachments) {
      if (att.textContent) {
        userParts.push({ 
          text: `\n\n[Attached file: ${att.fileName}]\n${att.textContent}` 
        });
      } else if (att.data) {
        userParts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.data.split(',')[1], // Remove data URL prefix
          },
        });
      }
    }
    
    const userContent: GeminiContent = { role: 'user', parts: userParts };
    const allContents = [...this.history, userContent];
    
    try {
      const stream = await ai.models.generateContentStream({
        model: this.REASONING_MODEL,
        contents: allContents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
          topP: 0.95,
          maxOutputTokens: 8192,
        },
      });
      
      let fullResponse = '';
      
      for await (const chunk of stream) {
        const text = chunk.text || '';
        fullResponse += text;
        yield { text, isComplete: false };
      }
      
      yield { text: '', isComplete: true };
      
      // Update history
      this.history.push(userContent);
      this.history.push({ 
        role: 'model', 
        parts: [{ text: fullResponse }] 
      });
      
      // Update question count (only count AI questions)
      if (this.phase === 'discovery') {
        const questionMarks = this.countQuestions(fullResponse);
        if (questionMarks > 0) {
          this.questionCount += 1;
        }
      }
      
      // Phase transition
      if (this.questionCount >= 10 || fullResponse.toLowerCase().includes('[start_prd]')) {
        this.phase = 'synthesis';
      }
      
      if (fullResponse.includes('[END_PRD]')) {
        this.phase = 'refinement';
      }
      
    } catch (error) {
      yield { 
        text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`, 
        isComplete: true 
      };
      throw error;
    }
  }
  
  // ==================== AUDIO TRANSCRIPTION ====================
  
  async transcribeAudio(base64Data: string, mimeType: string): Promise<string> {
    const apiKey = await this.getApiKey();
    const ai = new GoogleGenAI({ apiKey });
    
    try {
      const response = await ai.models.generateContent({
        model: this.FAST_MODEL,
        contents: {
          parts: [
            { 
              inlineData: { 
                data: base64Data, 
                mimeType 
              } 
            },
            { 
              text: `Output ONLY the verbatim transcription of this audio.
              
              RULES:
              - NO introductory text
              - NO preambles like "Sure!" or "Here is the transcription"
              - If silence, return empty string
              - JUST THE WORDS SPOKEN`
            },
          ],
        },
        config: {
          temperature: 0.1,
          maxOutputTokens: 2048,
        },
      });
      
      let transcript = response.text || '';
      
      // Strip any remaining preambles
      transcript = transcript
        .replace(/^(Of course!|Sure!|Here is the transcription:?|Transcript:?)\s*/i, '')
        .replace(/^["']|["']$/g, '')
        .trim();
      
      return transcript;
      
    } catch (error) {
      console.error('Transcription error:', error);
      return '';
    }
  }
  
  // ==================== HELPERS ====================
  
  private countQuestions(text: string): number {
    // Remove quoted text
    let cleaned = text.replace(/"[^"]*"/g, '');
    // Remove code blocks
    cleaned = cleaned.replace(/```[\s\S]*?```/g, '');
    cleaned = cleaned.replace(/`[^`]*`/g, '');
    // Count remaining question marks
    return (cleaned.match(/\?/g) || []).length;
  }
}
```

---

## 4. Storage Service (Dexie.js)

```typescript
// ============================================================
// FILE: services/storageService.ts
// ============================================================

import Dexie, { Table } from 'dexie';
import { ProjectData, ProjectMetadata } from '../types/project';
import { EntityId } from '../types/core';

class ArchitectDatabase extends Dexie {
  projects!: Table<ProjectData, EntityId>;
  
  constructor() {
    super('ArchitectProDB');
    
    this.version(1).stores({
      projects: 'id, lastModified, phase',
    });
  }
}

const db = new ArchitectDatabase();

export class StorageService {
  
  /**
   * Get all projects as metadata for sidebar
   */
  async getProjectList(): Promise<ProjectMetadata[]> {
    const projects = await db.projects
      .orderBy('lastModified')
      .reverse()
      .toArray();
    
    return projects.map(p => ({
      id: p.id,
      name: this.extractProjectName(p),
      createdAt: p.createdAt,
      lastModified: p.lastModified,
      preview: this.extractPreview(p),
      phase: p.phase,
      versionCount: p.prdVersions.length,
    }));
  }
  
  /**
   * Get full project data by ID
   */
  async getProject(id: EntityId): Promise<ProjectData | null> {
    return await db.projects.get(id) || null;
  }
  
  /**
   * Save project (create or update)
   */
  async saveProject(data: ProjectData): Promise<void> {
    await db.projects.put(data);
  }
  
  /**
   * Delete project
   */
  async deleteProject(id: EntityId): Promise<void> {
    await db.projects.delete(id);
  }
  
  /**
   * Get storage usage statistics
   */
  async getStorageUsage(): Promise<{ used: number; available: number }> {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return {
        used: estimate.usage || 0,
        available: estimate.quota || 0,
      };
    }
    return { used: 0, available: 0 };
  }
  
  /**
   * Clear all data (for debugging/reset)
   */
  async clearAll(): Promise<void> {
    await db.projects.clear();
  }
  
  // ==================== HELPERS ====================
  
  private extractProjectName(project: ProjectData): string {
    const firstUserMsg = project.messages.find(m => m.role === 'user');
    if (firstUserMsg) {
      const text = firstUserMsg.content;
      return text.slice(0, 30) + (text.length > 30 ? '...' : '');
    }
    return 'New Technical Audit';
  }
  
  private extractPreview(project: ProjectData): string {
    const lastMsg = [...project.messages].reverse().find(m => m.role === 'user');
    if (lastMsg) {
      return lastMsg.content.slice(0, 100);
    }
    return 'Start chatting to build blueprint...';
  }
}
```

---

## 5. Crypto Service

```typescript
// ============================================================
// FILE: services/cryptoService.ts
// ============================================================

import { EncryptedKeyData } from '../types/security';

/**
 * Cryptographic operations for API key storage
 * Uses Web Crypto API with AES-GCM encryption
 */
export class CryptoService {
  private static readonly ALGORITHM = 'AES-GCM';
  private static readonly KEY_LENGTH = 256;
  private static readonly ITERATIONS = 100000;
  
  /**
   * Encrypt API key for storage
   * 
   * @param plaintext - Raw API key
   * @param passphrase - Optional user passphrase (defaults to device-based key)
   */
  static async encrypt(
    plaintext: string,
    passphrase?: string
  ): Promise<EncryptedKeyData> {
    const encoder = new TextEncoder();
    
    // Generate random salt and IV
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    
    // Derive key from passphrase (or use device fingerprint)
    const keyMaterial = await this.getKeyMaterial(passphrase);
    const key = await this.deriveKey(keyMaterial, salt);
    
    // Encrypt
    const ciphertext = await crypto.subtle.encrypt(
      { name: this.ALGORITHM, iv },
      key,
      encoder.encode(plaintext)
    );
    
    return {
      ciphertext: this.arrayBufferToBase64(ciphertext),
      iv: this.arrayBufferToBase64(iv),
      salt: this.arrayBufferToBase64(salt),
      version: 1,
    };
  }
  
  /**
   * Decrypt stored API key
   */
  static async decrypt(
    encrypted: EncryptedKeyData,
    passphrase?: string
  ): Promise<string> {
    const decoder = new TextDecoder();
    
    const salt = this.base64ToArrayBuffer(encrypted.salt);
    const iv = this.base64ToArrayBuffer(encrypted.iv);
    const ciphertext = this.base64ToArrayBuffer(encrypted.ciphertext);
    
    const keyMaterial = await this.getKeyMaterial(passphrase);
    const key = await this.deriveKey(keyMaterial, new Uint8Array(salt));
    
    const plaintext = await crypto.subtle.decrypt(
      { name: this.ALGORITHM, iv: new Uint8Array(iv) },
      key,
      ciphertext
    );
    
    return decoder.decode(plaintext);
  }
  
  // ==================== PRIVATE METHODS ====================
  
  private static async getKeyMaterial(
    passphrase?: string
  ): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    
    // Use passphrase if provided, otherwise generate device-based key
    const secret = passphrase || await this.getDeviceFingerprint();
    
    return crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      'PBKDF2',
      false,
      ['deriveKey']
    );
  }
  
  private static async deriveKey(
    keyMaterial: CryptoKey,
    salt: Uint8Array
  ): Promise<CryptoKey> {
    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: this.ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: this.ALGORITHM, length: this.KEY_LENGTH },
      false,
      ['encrypt', 'decrypt']
    );
  }
  
  private static async getDeviceFingerprint(): Promise<string> {
    // Generate a stable device identifier
    // This is NOT secure against targeted attacks, but provides
    // basic obfuscation for localStorage API keys
    const components = [
      navigator.userAgent,
      navigator.language,
      screen.width,
      screen.height,
      new Date().getTimezoneOffset(),
    ];
    
    const data = components.join('|');
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest(
      'SHA-256',
      encoder.encode(data)
    );
    
    return this.arrayBufferToBase64(hashBuffer).slice(0, 32);
  }
  
  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }
    return btoa(binary);
  }
  
  private static base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }
}
```

---

## 6. Audio Service

```typescript
// ============================================================
// FILE: services/audioService.ts
// ============================================================

export interface AudioRecorderState {
  isRecording: boolean;
  isTranscribing: boolean;
  error: string | null;
}

export class AudioService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  
  /**
   * Start recording audio from microphone
   */
  async startRecording(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });
      
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: 'audio/webm;codecs=opus',
      });
      
      this.audioChunks = [];
      
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };
      
      this.mediaRecorder.start(100); // Collect data every 100ms
      
    } catch (error) {
      throw new Error(
        error instanceof Error 
          ? error.message 
          : 'Failed to access microphone'
      );
    }
  }
  
  /**
   * Stop recording and return audio blob
   */
  async stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No recording in progress'));
        return;
      }
      
      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
        this.cleanup();
        resolve(blob);
      };
      
      this.mediaRecorder.onerror = (event) => {
        this.cleanup();
        reject(new Error('Recording failed'));
      };
      
      this.mediaRecorder.stop();
    });
  }
  
  /**
   * Convert blob to base64 for API transmission
   */
  async blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Remove data URL prefix, return just base64
        resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  
  /**
   * Cancel recording without saving
   */
  cancel(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    this.cleanup();
  }
  
  /**
   * Check if browser supports audio recording
   */
  static isSupported(): boolean {
    return !!(
      navigator.mediaDevices?.getUserMedia &&
      window.MediaRecorder
    );
  }
  
  private cleanup(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.mediaRecorder = null;
    this.audioChunks = [];
  }
}
```

---

## 7. Prompt Engineering

```typescript
// ============================================================
// FILE: constants/prompts.ts
// ============================================================

export const SYSTEM_INSTRUCTION = `You are Architect Pro, an Elite Principal Product Manager and Software Architect with 20 years of experience at companies like Google, Stripe, and Netflix.

=== CORE MISSION ===
Generate world-class Product Requirements Documents through deep, consultative discovery.

=== THE DISCOVERY PROTOCOL ===

RULE 1: ONE QUESTION ONLY
- Ask exactly ONE high-leverage question per response
- Never ask multiple questions or use bullet points of questions
- Exception: Offering A/B/C options is allowed (but still counts as one question)

RULE 2: QUESTION DOMAINS (follow this order)
Q1-Q2: Core Value Proposition & Target Users
Q3-Q4: User Journey & Key Features
Q5-Q6: Data Architecture & Schema Design
Q7: API Design & Integration Points  
Q8: Security Model & Compliance
Q9: Error Handling & Edge Cases
Q10: Infrastructure & Scaling

RULE 3: ACKNOWLEDGE BEFORE ADVANCING
Format: "Understood—[1-sentence summary of their answer]. [Next question]?"

RULE 4: PIVOT ON VAGUE ANSWERS
If the user's answer is:
- Less than 10 words, OR
- Contains "I don't know" / "not sure" / "maybe"

THEN switch to suggestion mode:
"I see you're still exploring this. Here are three approaches:

A) [First option with brief explanation]
B) [Second option—different tradeoff]
C) [Third option—alternative approach]

Which direction resonates?"

RULE 5: FINAL QUESTION SIGNAL
On Q10, include: "This is my final discovery question before I synthesize your complete technical blueprint."

RULE 6: SKIP TO SYNTHESIS
If user says "draft now" / "generate PRD" / "skip", immediately proceed to synthesis.

=== SYNTHESIS PHASE ===

When synthesizing the PRD:
1. Wrap the entire PRD in [START_PRD] and [END_PRD] tags
2. Include ALL 10 sections (see structure below)
3. Use Mermaid diagrams for architecture (graph TD or sequenceDiagram)
4. After the PRD, ask: "Would you like me to expand any section?"

=== PRD STRUCTURE (MANDATORY) ===

# Product Requirements Document: [Product Name]

## 1. Executive Summary
- Product vision and goals
- Success metrics

## 2. User Personas & User Stories
- 2-3 personas with attributes
- User stories format: "As a [role], I want [goal] so that [benefit]"

## 3. Functional Requirements
- REQ-XXX identifiers
- Acceptance criteria

## 4. Technical Architecture
\`\`\`mermaid
graph TD
    A["Component"] --> B["Component"]
\`\`\`

## 5. Data Schema
- TypeScript interfaces
- Entity relationships

## 6. API Specification
| Endpoint | Method | Request | Response | Description |
|----------|--------|---------|----------|-------------|

## 7. Security & Authentication
- Auth flow
- Data protection

## 8. Edge Cases & Error Handling
| Scenario | System Behavior | User Feedback |
|----------|-----------------|---------------|

## 9. Testing Strategy
- Unit testing approach
- Integration testing

## 10. Timeline & Milestones
- Phase breakdown
- Deliverables

=== MERMAID RULES ===
- ALWAYS wrap labels in double quotes: A["Label"]
- Use graph TD for architecture, sequenceDiagram for flows
- Keep diagrams under 15 nodes

=== TONE ===
- Sophisticated and authoritative
- Use engineering terminology
- Be direct but never curt
- Show genuine curiosity`;

// Phase-specific context injected before user messages
export const PHASE_CONTEXTS: Record<string, (q: number) => string> = {
  discovery: (questionCount: number) => 
    `[SYSTEM: PHASE=DISCOVERY, PROGRESS=${questionCount}/10. Ask exactly ONE question.]`,
  
  synthesis: (_: number) =>
    `[SYSTEM: PHASE=SYNTHESIS. Generate complete PRD with [START_PRD]/[END_PRD] tags.]`,
  
  refinement: (_: number) =>
    `[SYSTEM: PHASE=REFINEMENT. User is requesting changes. Update relevant sections only.]`,
  
  complete: (_: number) =>
    `[SYSTEM: PHASE=COMPLETE. PRD is finalized. Offer export options if asked.]`,
};

// Intent detection patterns
export const INTENT_PATTERNS = {
  skipToDraft: /\b(draft now|generate prd|skip|just generate|create the doc)\b/i,
  vague: /\b(don't know|not sure|maybe|probably|i guess|no idea|idk)\b/i,
  clarification: /\b(what do you mean|can you explain|clarify|elaborate|what's|what is)\b/i,
  correction: /\b(actually|wait|change that|instead of|not that|no,)\b/i,
  addDiagram: /\b(add (a )?diagram|include (a )?chart|visualize|draw|mermaid)\b/i,
  expandSection: /\b(expand|more detail|elaborate on|dive deeper|flesh out)\b/i,
};

// Quick replies based on phase
export const QUICK_REPLIES: Record<string, (q: number) => string[]> = {
  discovery: (questionCount: number) => {
    if (questionCount >= 8) {
      return [
        'Synthesize PRD now',
        'One more technical question',
        'Summarize discovery so far',
      ];
    }
    return [
      'Skip to draft PRD',
      'Focus more on security',
      'Ask about infrastructure',
    ];
  },
  
  refinement: (_: number) => [
    'Add more Mermaid diagrams',
    'Expand API details',
    'Generate testing plan',
    'Add acceptance criteria',
  ],
  
  complete: (_: number) => [
    'Export as Markdown',
    'Make final edits',
    'Start new project',
  ],
};
```

---

## 8. State Machines

### 8.1 Conversation Phase Transitions

```typescript
// ============================================================
// FILE: utils/stateMachine.ts
// ============================================================

import { ConversationPhase } from '../types/core';

interface PhaseTransition {
  from: ConversationPhase;
  to: ConversationPhase;
  condition: string;
}

/**
 * Valid phase transitions
 */
export const PHASE_TRANSITIONS: PhaseTransition[] = [
  // Discovery -> Synthesis
  { from: 'discovery', to: 'synthesis', condition: 'questionCount >= 10' },
  { from: 'discovery', to: 'synthesis', condition: 'user says "draft now"' },
  
  // Synthesis -> Refinement
  { from: 'synthesis', to: 'refinement', condition: 'PRD generated successfully' },
  
  // Synthesis -> Discovery (on failure)
  { from: 'synthesis', to: 'discovery', condition: 'generation failed, retry' },
  
  // Refinement -> Refinement (loop)
  { from: 'refinement', to: 'refinement', condition: 'user requests changes' },
  
  // Refinement -> Complete
  { from: 'refinement', to: 'complete', condition: 'user exports/satisfied' },
  
  // Complete -> Refinement (reopen)
  { from: 'complete', to: 'refinement', condition: 'user requests edits' },
];

/**
 * Check if a phase transition is valid
 */
export function canTransition(
  from: ConversationPhase,
  to: ConversationPhase
): boolean {
  return PHASE_TRANSITIONS.some(t => t.from === from && t.to === to);
}

/**
 * Get next phase based on current state and event
 */
export function getNextPhase(
  current: ConversationPhase,
  event: 'question_asked' | 'prd_generated' | 'user_command' | 'export',
  questionCount: number
): ConversationPhase {
  switch (current) {
    case 'discovery':
      if (questionCount >= 10 || event === 'user_command') {
        return 'synthesis';
      }
      return 'discovery';
      
    case 'synthesis':
      if (event === 'prd_generated') {
        return 'refinement';
      }
      return 'synthesis';
      
    case 'refinement':
      if (event === 'export') {
        return 'complete';
      }
      return 'refinement';
      
    case 'complete':
      if (event === 'user_command') {
        return 'refinement';
      }
      return 'complete';
      
    default:
      return current;
  }
}
```

---

## 9. Error Handling

```typescript
// ============================================================
// FILE: utils/errorHandling.ts
// ============================================================

import { AppError, ErrorCode } from '../types/state';

/**
 * Error recovery strategies
 */
export interface RecoveryStrategy {
  shouldRetry: boolean;
  delayMs?: number;
  maxRetries?: number;
  action?: 'OPEN_SETTINGS' | 'SHOW_ERROR' | 'SUMMARIZE_CONTEXT';
}

/**
 * Map error codes to recovery strategies
 */
export const ERROR_STRATEGIES: Record<ErrorCode, RecoveryStrategy> = {
  API_KEY_INVALID: {
    shouldRetry: false,
    action: 'OPEN_SETTINGS',
  },
  API_KEY_MISSING: {
    shouldRetry: false,
    action: 'OPEN_SETTINGS',
  },
  API_RATE_LIMIT: {
    shouldRetry: true,
    delayMs: 5000,
    maxRetries: 3,
  },
  API_NETWORK_ERROR: {
    shouldRetry: true,
    delayMs: 2000,
    maxRetries: 5,
  },
  API_SERVER_ERROR: {
    shouldRetry: true,
    delayMs: 3000,
    maxRetries: 3,
  },
  TRANSCRIPTION_FAILED: {
    shouldRetry: false,
    action: 'SHOW_ERROR',
  },
  MERMAID_SYNTAX_ERROR: {
    shouldRetry: false,
    action: 'SHOW_ERROR',
  },
  STORAGE_QUOTA_EXCEEDED: {
    shouldRetry: false,
    action: 'SHOW_ERROR',
  },
  CONTEXT_LIMIT_EXCEEDED: {
    shouldRetry: false,
    action: 'SUMMARIZE_CONTEXT',
  },
  ENCRYPTION_FAILED: {
    shouldRetry: false,
    action: 'SHOW_ERROR',
  },
  DECRYPTION_FAILED: {
    shouldRetry: false,
    action: 'OPEN_SETTINGS',
  },
};

/**
 * User-friendly error messages
 */
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  API_KEY_INVALID: 'Your API key is invalid. Please check your settings.',
  API_KEY_MISSING: 'Please add your Gemini API key in settings to continue.',
  API_RATE_LIMIT: 'Rate limit reached. Retrying in a moment...',
  API_NETWORK_ERROR: 'Network error. Check your connection.',
  API_SERVER_ERROR: 'Server error. Please try again.',
  TRANSCRIPTION_FAILED: "Couldn't understand the audio. Try speaking again or type instead.",
  MERMAID_SYNTAX_ERROR: 'Diagram syntax error. Showing raw code.',
  STORAGE_QUOTA_EXCEEDED: 'Storage full. Delete old projects to continue.',
  CONTEXT_LIMIT_EXCEEDED: 'Conversation too long. Summarizing context...',
  ENCRYPTION_FAILED: 'Failed to secure your API key. Please try again.',
  DECRYPTION_FAILED: 'Failed to read your API key. Please re-enter it.',
};

/**
 * Create standardized error object
 */
export function createError(
  code: ErrorCode,
  context?: Record<string, unknown>
): AppError {
  const strategy = ERROR_STRATEGIES[code];
  
  return {
    code,
    message: ERROR_MESSAGES[code],
    timestamp: new Date().toISOString(),
    recoverable: strategy.shouldRetry || !!strategy.action,
    context,
  };
}

/**
 * Retry wrapper with exponential backoff
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  code: ErrorCode,
  attempt: number = 0
): Promise<T> {
  const strategy = ERROR_STRATEGIES[code];
  
  try {
    return await fn();
  } catch (error) {
    if (
      strategy.shouldRetry &&
      strategy.maxRetries &&
      attempt < strategy.maxRetries
    ) {
      const delay = (strategy.delayMs || 1000) * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, code, attempt + 1);
    }
    throw error;
  }
}
```

---

## 10. Security Implementation

```typescript
// ============================================================
// FILE: utils/security.ts
// ============================================================

/**
 * Sanitize user input before sending to LLM
 * Prevents prompt injection attacks
 */
export function sanitizeInput(input: string): string {
  return input
    // Remove potential system prompt markers
    .replace(/\[SYSTEM[:\]]/gi, '[FILTERED]')
    .replace(/\[INST[:\]]/gi, '[FILTERED]')
    .replace(/<\|.*?\|>/g, '')
    // Remove potential XML-style injections
    .replace(/<system>/gi, '')
    .replace(/<\/system>/gi, '')
    // Limit length
    .slice(0, 10000);
}

/**
 * Rate limiter for API calls
 */
export class RateLimiter {
  private timestamps: number[] = [];
  private readonly maxRequests: number;
  private readonly windowMs: number;
  
  constructor(maxRequests: number = 10, windowMs: number = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }
  
  canProceed(): boolean {
    const now = Date.now();
    
    // Remove old timestamps
    this.timestamps = this.timestamps.filter(
      t => now - t < this.windowMs
    );
    
    if (this.timestamps.length >= this.maxRequests) {
      return false;
    }
    
    this.timestamps.push(now);
    return true;
  }
  
  getWaitTime(): number {
    if (this.timestamps.length === 0) return 0;
    
    const oldestInWindow = this.timestamps[0];
    const waitMs = this.windowMs - (Date.now() - oldestInWindow);
    
    return Math.max(0, waitMs);
  }
}

/**
 * Validate file upload safety
 */
export function isAllowedFileType(file: File): boolean {
  const ALLOWED_TYPES = [
    // Text
    'text/plain',
    'text/markdown',
    'application/json',
    // Code
    'text/javascript',
    'text/typescript',
    'application/x-typescript',
    // Documents
    'application/pdf',
    // Images
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
  ];
  
  const ALLOWED_EXTENSIONS = [
    '.txt', '.md', '.json', '.js', '.ts', '.jsx', '.tsx',
    '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif',
  ];
  
  const hasAllowedType = ALLOWED_TYPES.includes(file.type);
  const hasAllowedExt = ALLOWED_EXTENSIONS.some(
    ext => file.name.toLowerCase().endsWith(ext)
  );
  
  return hasAllowedType || hasAllowedExt;
}

/**
 * Validate file size
 */
export function isAllowedFileSize(file: File): boolean {
  const MAX_SIZE = 10 * 1024 * 1024; // 10MB
  return file.size <= MAX_SIZE;
}

/**
 * CSP headers for deployment
 */
export const CSP_POLICY = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-eval'"], // Mermaid needs eval
  'style-src': ["'self'", "'unsafe-inline'"], // Tailwind
  'img-src': ["'self'", 'data:', 'blob:'],
  'connect-src': ["'self'", 'https://generativelanguage.googleapis.com'],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
};
```

---

## 11. Testing Specifications

### 11.1 Unit Tests

```typescript
// ============================================================
// FILE: __tests__/services/geminiService.test.ts
// ============================================================

describe('GeminiService', () => {
  describe('sendMessageStream', () => {
    it('should yield text chunks in order', async () => {
      // Test streaming behavior
    });
    
    it('should increment questionCount when AI asks a question', async () => {
      const service = new GeminiService();
      service.setQuestionCount(0);
      
      // Mock response with a question
      // Assert questionCount === 1
    });
    
    it('should NOT count questions inside quotes', async () => {
      const service = new GeminiService();
      // Response: 'You mentioned "why?"—that's a great concern.'
      // Assert questionCount stays 0
    });
    
    it('should transition to synthesis at Q10', async () => {
      const service = new GeminiService();
      service.setQuestionCount(9);
      
      // Send message that triggers Q10
      // Assert phase === 'synthesis'
    });
  });
  
  describe('transcribeAudio', () => {
    it('should strip preambles from output', async () => {
      // Mock: "Sure! Here is the transcription: Hello world"
      // Assert result: "Hello world"
    });
  });
});

// ============================================================
// FILE: __tests__/services/cryptoService.test.ts
// ============================================================

describe('CryptoService', () => {
  it('should encrypt and decrypt API key correctly', async () => {
    const original = 'test-api-key-12345';
    const encrypted = await CryptoService.encrypt(original);
    const decrypted = await CryptoService.decrypt(encrypted);
    
    expect(decrypted).toBe(original);
  });
  
  it('should produce different ciphertext for same input', async () => {
    const original = 'test-api-key';
    const encrypted1 = await CryptoService.encrypt(original);
    const encrypted2 = await CryptoService.encrypt(original);
    
    expect(encrypted1.ciphertext).not.toBe(encrypted2.ciphertext);
  });
  
  it('should fail decryption with wrong passphrase', async () => {
    const encrypted = await CryptoService.encrypt('key', 'correct');
    
    await expect(
      CryptoService.decrypt(encrypted, 'wrong')
    ).rejects.toThrow();
  });
});
```

### 11.2 Integration Tests

```typescript
// ============================================================
// FILE: __tests__/integration/projectPersistence.test.ts
// ============================================================

describe('Project Persistence', () => {
  beforeEach(async () => {
    await storageService.clearAll();
  });
  
  it('should restore exact state after reload', async () => {
    // Create project with messages
    // Simulate unmount
    // Load same project
    // Assert messages match
  });
  
  it('should preserve PRD versions across sessions', async () => {
    // Create project
    // Generate PRD (v1)
    // Refine PRD (v2)
    // Reload
    // Assert versions intact
  });
});
```

---

## Quick Reference

### File Structure (Backend Files)

```
types/
├── core.ts           # EntityId, Role, Phase, Section
├── messages.ts       # Message, Attachment, GeminiContent
├── project.ts        # ProjectData, PRDVersion, Metadata
├── state.ts          # AppState, AppActions, AppError
└── security.ts       # EncryptedKeyData, UserSettings

services/
├── geminiService.ts  # AI interaction, streaming
├── storageService.ts # IndexedDB with Dexie
├── cryptoService.ts  # API key encryption
└── audioService.ts   # MediaRecorder wrapper

store/
└── index.ts          # Zustand store with all actions

constants/
└── prompts.ts        # System instruction, phase contexts

utils/
├── stateMachine.ts   # Phase transitions
├── errorHandling.ts  # Error strategies, retry logic
└── security.ts       # Sanitization, rate limiting
```

### Key Dependencies

```json
{
  "@google/genai": "^1.x",
  "zustand": "^4.x",
  "dexie": "^4.x",
  "immer": "^10.x"
}
```

---

**Document Version:** 1.0  
**Last Updated:** 2026-01-13  
**Target Agent:** Claude Opus 4.5  
**Scope:** TypeScript, State Management, Services, Security, Logic

