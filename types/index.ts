// ============================================================
// Consolidated Type Exports
// ============================================================

// Chat types
export { Role } from './chat';
export type { Message, Attachment } from './chat';

// PRD types
export type { PRDVersion, PrdSection } from './prd';

// Project types
export type {
  ProjectMetadata,
  ProjectData,
  ProjectMetadataExtended,
  TechStack,
  ProjectVision,
} from './project';

// UI types
export type { ConversationPhase, SidebarState, PrdPanelState } from './ui';

// Gemini types
export type { GeminiContent, GeminiPart, PRDMetadata, UnifiedMessage } from './gemini';
export { toUnifiedMessages, toGeminiContents } from './gemini';

// Auth types
export type { AuthUser, AuthState, AuthMode } from './auth';
