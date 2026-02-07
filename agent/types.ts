// ============================================================
// Agent-Specific Types
// ============================================================

import type { ConversationPhase, PRDMetadata } from '../types';

export interface AgentResponse {
  /** The full text response from the agent */
  fullText: string;
  /** Cleaned message text (PRD tags stripped if present) */
  displayText: string;
  /** Extracted PRD content, if any was generated */
  prdContent: string | null;
  /** Updated conversation phase */
  phase: ConversationPhase;
  /** Updated question count */
  questionCount: number;
  /** Updated metadata */
  metadata: PRDMetadata;
}

export interface StreamChunk {
  text: string;
  isComplete: boolean;
}

export interface AgentConfig {
  /** Provider ID: 'gemini' | 'claude' | 'openai' | 'grok' */
  providerId?: string;
  /** Model ID: 'gemini-3-pro-preview', 'claude-sonnet-4-20250514', etc. */
  modelId?: string;
  /** API key for the selected provider */
  apiKey?: string;
  /** Temperature override */
  temperature?: number;

  techStack?: {
    frontend: string;
    backend: string;
  };
  ragChunks?: string[];
}
