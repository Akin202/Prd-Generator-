// ============================================================
// Project Domain Types
// ============================================================

import type { Message } from './chat';
import type { PRDVersion } from './prd';
import type { ConversationPhase } from './ui';
import type { GeminiContent } from './gemini';

export interface ProjectMetadata {
  id: string;
  name: string;
  lastModified: string;
  preview: string;
}

export interface ProjectData {
  messages: Message[];
  prdContent: string;
  prdHistory: PRDVersion[];
  history: GeminiContent[];
  phase?: ConversationPhase;
  metadata?: ProjectMetadataExtended;
}

export interface ProjectMetadataExtended {
  productName?: string;
  phase?: string;
  completedSections?: string[];
  questionCount?: number;
}

export interface TechStack {
  frontend: 'react' | 'next' | 'vue' | 'angular' | 'svelte' | string;
  backend: 'firebase' | 'supabase' | 'node' | 'python' | 'go' | string;
  database?: 'firestore' | 'postgres' | 'mysql' | 'mongodb' | string;
  hosting?: 'vercel' | 'firebase' | 'aws' | 'gcp' | string;
}

export interface ProjectVision {
  projectName: string;
  description: string;
  industry?: string;
}
