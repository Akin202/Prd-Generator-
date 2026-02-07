# Architect Pro — Complete System Specification v2.0

> **Document Purpose:** This is the definitive technical specification for Architect Pro. Any AI agent receiving this document as context has complete implementation authority. All code, features, and extensions MUST conform to this specification.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Philosophy](#2-system-philosophy)
3. [User Personas & Journey Maps](#3-user-personas--journey-maps)
4. [Functional Requirements](#4-functional-requirements)
5. [TypeScript Data Schemas](#5-typescript-data-schemas)
6. [State Machine Definitions](#6-state-machine-definitions)
7. [System Architecture](#7-system-architecture)
8. [Component Hierarchy](#8-component-hierarchy)
9. [API Contracts](#9-api-contracts)
10. [Prompt Engineering Specification](#10-prompt-engineering-specification)
11. [Security Threat Model](#11-security-threat-model)
12. [Error Handling Matrix](#12-error-handling-matrix)
13. [UI/UX Specification](#13-uiux-specification)
14. [File Structure Blueprint](#14-file-structure-blueprint)
15. [Testing Strategy](#15-testing-strategy)
16. [Deployment & Infrastructure](#16-deployment--infrastructure)
17. [Implementation Checklist](#17-implementation-checklist)

---

## 1. Executive Summary

### 1.1 Product Definition

**Architect Pro** is an AI-powered consultative PRD generation system that transforms product visions into implementation-ready technical documentation through structured interrogation.

### 1.2 Core Value Proposition

| Traditional PRD Tools | Architect Pro |
|----------------------|---------------|
| Template filling | Deep technical discovery |
| Generic outputs | Context-aware specifications |
| Single-pass generation | Iterative refinement |
| Shallow documentation | API specs, data schemas, threat models |

### 1.3 Success Metrics

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| Discovery Depth | 10 high-leverage questions before synthesis | Question counter in UI |
| PRD Completeness | 100% contain API specs + data schemas | Section validation |
| User Engagement | <2 vague answers per session | Pivot mode trigger rate |
| Time to First PRD | <15 minutes | Session timestamp delta |
| Export Rate | >80% of sessions | Download event tracking |

### 1.4 Non-Goals (Explicit Exclusions)

- **Not a project management tool** — No task tracking, sprints, or assignments
- **Not a code generator** — Outputs documentation, not executable code
- **Not multi-tenant SaaS** — Local-first, single-user architecture
- **Not a collaboration tool** — No real-time multi-user editing

---

## 2. System Philosophy

### 2.1 The Consultative Model

```
┌─────────────────────────────────────────────────────────────────┐
│                    THE ARCHITECT PRO DIFFERENCE                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   Generic AI:  User Input ──────────────────────► PRD Output    │
│                     (single pass, shallow)                       │
│                                                                  │
│   Architect Pro:                                                 │
│                                                                  │
│   User Vision ──► Q1 ──► A1 ──► Q2 ──► A2 ──► ... ──► Q10      │
│        │                                               │         │
│        │         (10 rounds of deep discovery)         │         │
│        │                                               ▼         │
│        └───────────────────────────────────────► PRD Synthesis   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Design Principles

1. **Interrogation > Generation** — Value lies in the questions asked, not just the output
2. **One Question at a Time** — Never overwhelm; maintain conversational flow
3. **Context Accumulation** — Each answer enriches the next question
4. **Graceful Degradation** — Vague answers trigger helpful suggestions
5. **Local-First Privacy** — All data stays in the user's browser
6. **Progressive Disclosure** — PRD builds incrementally as context grows

### 2.3 The Discovery Protocol

```mermaid
flowchart TD
    START([User Starts Session]) --> INIT[Initialize Discovery Phase]
    INIT --> Q1{Ask Question 1}
    Q1 --> A1[User Answers]
    A1 --> EVAL1{Is Answer Vague?}
    EVAL1 -->|Yes| PIVOT1[Offer 3 Options A/B/C]
    EVAL1 -->|No| CONTEXT1[Add to Context]
    PIVOT1 --> SELECT1[User Selects Option]
    SELECT1 --> CONTEXT1
    CONTEXT1 --> CHECK1{Question Count < 10?}
    CHECK1 -->|Yes| Q2{Ask Next Question}
    Q2 --> A2[...]
    CHECK1 -->|No| SYNTH[Synthesize PRD]
    SYNTH --> RENDER[Render in Right Panel]
    RENDER --> REFINE{User Requests Changes?}
    REFINE -->|Yes| ITERATE[Refinement Loop]
    ITERATE --> RENDER
    REFINE -->|No| EXPORT[Export/Download]
```

---

## 3. User Personas & Journey Maps

### 3.1 Persona: The Visionary Founder

| Attribute | Details |
|-----------|---------|
| **Name** | Alex Chen |
| **Role** | Non-technical Founder |
| **Technical Level** | Low (understands concepts, not implementation) |
| **Goal** | Convert voice notes → Technical spec for dev team |
| **Pain Point** | "Developers say my requirements are too vague" |
| **Success State** | Hands PRD to dev shop, they start building immediately |

**User Journey:**
```
1. Alex opens Architect Pro
2. Records voice note: "I want an app like Uber but for dog walkers"
3. System transcribes and asks: "What's your monetization model—commission per booking or subscription?"
4. Alex types: "Commission I guess?"
5. System pivots: "Here are 3 commission structures: A) 15% flat, B) Tiered by volume, C) Dynamic pricing. Which fits?"
6. Alex selects B
7. [... 8 more questions ...]
8. PRD generated with API specs, data models, payment flow
9. Alex downloads .doc, sends to dev agency
```

### 3.2 Persona: The Senior PM

| Attribute | Details |
|-----------|---------|
| **Name** | Sarah Park |
| **Role** | Senior Product Manager at SaaS company |
| **Technical Level** | Medium (reads code, understands APIs) |
| **Goal** | Automate PRD grunt work while ensuring rigor |
| **Pain Point** | "I spend 3 days writing specs that still miss edge cases" |
| **Success State** | PRD with complete error matrix, ready for sprint planning |

**User Journey:**
```
1. Sarah opens Architect Pro with existing .json schema file
2. Drags in data model file
3. System: "I see a User entity with role field. What are the permission boundaries between admin/member/guest?"
4. Sarah explains RBAC requirements
5. System probes: "What happens if an admin demotes themselves? Should the system prevent orphaned teams?"
6. Sarah: "Good catch—prevent it."
7. [... continues ...]
8. PRD includes permission matrix, API auth specs, edge case table
9. Sarah exports to Markdown, commits to GitHub
```

### 3.3 Persona: The Lead Engineer

| Attribute | Details |
|-----------|---------|
| **Name** | Marcus Johnson |
| **Role** | Tech Lead at startup |
| **Technical Level** | High (writes architecture, reviews PRs) |
| **Goal** | Generate RFC diagrams without manual drawing |
| **Pain Point** | "Mermaid syntax is tedious; I just want to describe the flow" |
| **Success State** | Mermaid diagrams + API contract table in 10 minutes |

**User Journey:**
```
1. Marcus: "I need a webhook retry system with exponential backoff"
2. System: "What's the max retry count and ceiling delay?"
3. Marcus: "5 retries, max 5 minute delay"
4. System: "Should failed webhooks go to a dead-letter queue or alert on-call?"
5. Marcus: "DLQ with async reprocessing"
6. System generates sequence diagram + state machine for retry logic
7. Marcus copies Mermaid code into internal RFC
```

---

## 4. Functional Requirements

### 4.1 Discovery Engine Requirements

| ID | Requirement | Acceptance Criteria | Priority |
|----|------------|---------------------|----------|
| **REQ-D001** | State-Aware Interrogation | System displays `Q{n}/10` progress indicator; counter increments only when AI asks a question (not user) | P0 |
| **REQ-D002** | Single Question Rule | AI response contains exactly ONE question mark (excluding quoted text or code blocks) | P0 |
| **REQ-D003** | Context Retention | AI references specific terms from previous answers; test by searching response for quoted user phrases | P0 |
| **REQ-D004** | Pivot Mode | If user answer is <10 words AND contains "don't know" OR "not sure" OR "maybe", AI must offer 3 lettered options | P1 |
| **REQ-D005** | Domain Detection | If user mentions "FinTech", next question must include "PCI" or "compliance" or "regulation" | P1 |
| **REQ-D006** | Skip-to-Draft | If user types "draft now" or "generate PRD", immediately synthesize regardless of question count | P1 |
| **REQ-D007** | Final Question Signal | On Q10, response must include phrase "This is my final discovery question" | P2 |

### 4.2 Interface Requirements

| ID | Requirement | Acceptance Criteria | Priority |
|----|------------|---------------------|----------|
| **REQ-I001** | Dual-Panel Layout | Left panel (chat) and right panel (PRD) visible simultaneously on screens ≥1024px | P0 |
| **REQ-I002** | Responsive Collapse | On screens <1024px, PRD panel is hidden by default; toggle button switches between panels | P0 |
| **REQ-I003** | Live PRD Rendering | When `[START_PRD]...[END_PRD]` detected in AI response, content renders in right panel within 500ms | P0 |
| **REQ-I004** | Mermaid Rendering | Code blocks with ` ```mermaid ` fence render as SVG diagrams, not raw text | P0 |
| **REQ-I005** | Markdown Tables | GFM tables render with borders and alternating row colors | P1 |
| **REQ-I006** | Syntax Highlighting | Code blocks with language hints (` ```typescript `) render with syntax colors | P2 |

### 4.3 Input Requirements

| ID | Requirement | Acceptance Criteria | Priority |
|----|------------|---------------------|----------|
| **REQ-IN001** | Text Input | Textarea accepts multi-line input; Enter sends, Shift+Enter newlines | P0 |
| **REQ-IN002** | Audio Recording | Microphone button starts/stops recording; visual indicator when active | P0 |
| **REQ-IN003** | Audio Transcription | Recorded audio transcribed via Gemini Flash; result appears in input field | P0 |
| **REQ-IN004** | File Drag-and-Drop | `.json`, `.ts`, `.md`, `.txt` files can be dropped; content injected into context | P1 |
| **REQ-IN005** | Image Upload | `.png`, `.jpg`, `.webp` files sent as inline data to Gemini | P1 |
| **REQ-IN006** | PDF Upload | `.pdf` files sent as inline data for document analysis | P2 |

### 4.4 Persistence Requirements

| ID | Requirement | Acceptance Criteria | Priority |
|----|------------|---------------------|----------|
| **REQ-P001** | Session Persistence | Refreshing page restores exact chat state and PRD content | P0 |
| **REQ-P002** | Multi-Project Support | Sidebar lists all projects; clicking switches context | P0 |
| **REQ-P003** | PRD Versioning | Each PRD generation creates snapshot; version selector shows all snapshots | P1 |
| **REQ-P004** | Version Revert | Clicking previous version restores that PRD content without affecting chat | P1 |
| **REQ-P005** | Project Rename | Double-click project name to edit inline | P2 |
| **REQ-P006** | Project Delete | Delete button with confirmation removes project and all associated data | P1 |

### 4.5 Export Requirements

| ID | Requirement | Acceptance Criteria | Priority |
|----|------------|---------------------|----------|
| **REQ-E001** | Markdown Export | Download button saves PRD as `.md` file with original formatting | P0 |
| **REQ-E002** | Word Export | Download button option saves PRD as `.doc` with basic styling | P1 |
| **REQ-E003** | Copy to Clipboard | Copy button places PRD text in clipboard; toast confirms success | P0 |
| **REQ-E004** | Mermaid PNG Export | Individual diagram export as PNG image | P2 |

### 4.6 API Key Requirements

| ID | Requirement | Acceptance Criteria | Priority |
|----|------------|---------------------|----------|
| **REQ-K001** | BYOK Input | Settings modal allows user to paste Gemini API key | P0 |
| **REQ-K002** | Key Validation | On save, test API key with minimal request; show success/error | P0 |
| **REQ-K003** | Secure Storage | Key stored in localStorage with AES-256 encryption (or obfuscation if no PIN) | P1 |
| **REQ-K004** | Key Never Logged | API key never appears in console.log, error messages, or network inspector (beyond actual API calls) | P0 |

---

## 5. TypeScript Data Schemas

### 5.1 Core Types

```typescript
// ============================================================
// FILE: types/core.ts
// PURPOSE: Core domain types used throughout the application
// ============================================================

/**
 * Unique identifier type for all entities
 * Format: 9-character alphanumeric (e.g., "a1b2c3d4e")
 */
export type EntityId = string;

/**
 * ISO 8601 timestamp string
 * Format: "2024-01-15T10:30:00.000Z"
 */
export type ISOTimestamp = string;

/**
 * Message sender role
 */
export enum Role {
  USER = 'user',
  AGENT = 'agent',
  SYSTEM = 'system'  // For internal system messages (not displayed)
}

/**
 * Conversation phase in the discovery workflow
 */
export type ConversationPhase = 
  | 'discovery'      // Q1-Q10: Interrogation phase
  | 'synthesis'      // Generating PRD
  | 'refinement'     // Post-PRD edits
  | 'complete';      // Final state

/**
 * User intent classification for each message
 */
export type UserIntent = 
  | 'answer'           // Direct response to question
  | 'clarification'    // Asking for more detail
  | 'skip'             // "I don't know" / vague
  | 'command'          // "Draft now", "Add diagram"
  | 'correction';      // "Actually, change X to Y"
```

### 5.2 Message Types

```typescript
// ============================================================
// FILE: types/messages.ts
// PURPOSE: Chat message and conversation types
// ============================================================

import { EntityId, ISOTimestamp, Role, UserIntent } from './core';

/**
 * Attachment metadata for files/images
 */
export interface Attachment {
  id: EntityId;
  type: 'image' | 'document' | 'code' | 'audio';
  mimeType: string;
  fileName: string;
  /** Base64-encoded data for inline display */
  data?: string;
  /** Extracted text content for documents */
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
  /** Attachments sent with this message */
  attachments?: Attachment[];
  /** AI-classified intent (only for USER messages) */
  intent?: UserIntent;
  /** If this message triggered a PRD update */
  triggeredPrdUpdate?: boolean;
  /** Token count for context management */
  tokenCount?: number;
}

/**
 * Gemini API content format (for history)
 */
export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export type GeminiPart = 
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };
```

### 5.3 Project Types

```typescript
// ============================================================
// FILE: types/project.ts
// PURPOSE: Project and PRD storage types
// ============================================================

import { EntityId, ISOTimestamp, ConversationPhase } from './core';
import { Message, GeminiContent } from './messages';

/**
 * PRD version snapshot
 */
export interface PRDVersion {
  id: EntityId;
  content: string;
  timestamp: ISOTimestamp;
  /** What triggered this version (synthesis, refinement, manual edit) */
  trigger: 'synthesis' | 'refinement' | 'manual';
  /** Question count at time of generation */
  questionCount: number;
  /** Word count for display */
  wordCount: number;
}

/**
 * Project metadata for sidebar display
 */
export interface ProjectMetadata {
  id: EntityId;
  name: string;
  createdAt: ISOTimestamp;
  lastModified: ISOTimestamp;
  /** First 100 chars of last user message */
  preview: string;
  /** Current phase */
  phase: ConversationPhase;
  /** Number of PRD versions */
  versionCount: number;
}

/**
 * Complete project data (stored in IndexedDB)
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
  
  // User Preferences (per-project)
  preferences: ProjectPreferences;
}

/**
 * PRD sections that have been completed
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

/**
 * Per-project preferences
 */
export interface ProjectPreferences {
  /** Preferred output style */
  prdStyle: 'technical' | 'executive' | 'hybrid';
  /** Include Mermaid diagrams */
  includeDiagrams: boolean;
  /** Target audience technical level */
  audienceLevel: 'developer' | 'pm' | 'stakeholder';
}
```

### 5.4 Application State Types

```typescript
// ============================================================
// FILE: types/state.ts
// PURPOSE: Application-level state types for Zustand store
// ============================================================

import { EntityId, ConversationPhase } from './core';
import { Message } from './messages';
import { ProjectMetadata, ProjectData, PRDVersion } from './project';

/**
 * Global application state
 */
export interface AppState {
  // Project Management
  projects: ProjectMetadata[];
  activeProjectId: EntityId | null;
  
  // Active Session State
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
 * Application error type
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
  | 'API_RATE_LIMIT'
  | 'API_NETWORK_ERROR'
  | 'TRANSCRIPTION_FAILED'
  | 'MERMAID_SYNTAX_ERROR'
  | 'STORAGE_QUOTA_EXCEEDED'
  | 'CONTEXT_LIMIT_EXCEEDED';

/**
 * Zustand store actions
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
  
  // UI Actions
  toggleSidebar: () => void;
  togglePrdPanel: () => void;
  setError: (error: AppError | null) => void;
  
  // Audio Actions
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string>;
}

export type AppStore = AppState & AppActions;
```

### 5.5 API Key Management Types

```typescript
// ============================================================
// FILE: types/security.ts
// PURPOSE: API key and security-related types
// ============================================================

/**
 * Encrypted API key storage format
 */
export interface EncryptedKeyData {
  /** Encrypted key ciphertext (Base64) */
  ciphertext: string;
  /** Initialization vector (Base64) */
  iv: string;
  /** Salt for key derivation (Base64) */
  salt: string;
  /** Algorithm version for future migrations */
  version: 1;
}

/**
 * API key validation result
 */
export interface KeyValidationResult {
  valid: boolean;
  error?: string;
  /** Models available with this key */
  availableModels?: string[];
}

/**
 * Settings stored in localStorage
 */
export interface UserSettings {
  /** Encrypted API key (null if not set) */
  apiKey: EncryptedKeyData | null;
  /** Theme preference */
  theme: 'dark' | 'light' | 'system';
  /** Default project preferences */
  defaultPreferences: ProjectPreferences;
  /** Onboarding completed */
  onboardingComplete: boolean;
}
```

---

## 6. State Machine Definitions

### 6.1 Conversation Phase State Machine

```mermaid
stateDiagram-v2
    [*] --> Discovery: Session Start
    
    Discovery --> Discovery: Q1-Q9 Asked
    Discovery --> Synthesis: Q10 Answered OR "Draft Now" Command
    Discovery --> Synthesis: User explicitly requests PRD
    
    Synthesis --> Refinement: PRD Generated
    Synthesis --> Discovery: Generation Failed (Retry)
    
    Refinement --> Refinement: User requests changes
    Refinement --> Complete: User satisfied / Exports
    
    Complete --> Refinement: User reopens for edits
    Complete --> [*]: Session Exported/Closed
    
    note right of Discovery
        questionCount: 0-10
        Each question increments counter
        Vague answers trigger Pivot Mode
    end note
    
    note right of Synthesis
        Full context sent to LLM
        PRD wrapped in [START_PRD][END_PRD]
        Includes all 10 sections
    end note
    
    note right of Refinement
        Incremental updates only
        Version snapshot on each change
    end note
```

### 6.2 Message Processing State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle
    
    Idle --> ProcessingInput: User Submits Message
    
    ProcessingInput --> Transcribing: Audio Attachment Detected
    ProcessingInput --> ParsingAttachments: File Attachments Detected
    ProcessingInput --> SendingToLLM: Text Only
    
    Transcribing --> ParsingAttachments: Transcription Complete
    Transcribing --> Error: Transcription Failed
    
    ParsingAttachments --> SendingToLLM: All Files Parsed
    ParsingAttachments --> Error: Unsupported File Type
    
    SendingToLLM --> StreamingResponse: API Call Success
    SendingToLLM --> Error: API Error
    
    StreamingResponse --> StreamingResponse: Chunk Received
    StreamingResponse --> ProcessingResponse: Stream Complete
    
    ProcessingResponse --> ExtractingPRD: Contains [START_PRD]
    ProcessingResponse --> UpdatingChat: No PRD Content
    
    ExtractingPRD --> RenderingMermaid: Mermaid Blocks Found
    ExtractingPRD --> UpdatingPRD: No Diagrams
    
    RenderingMermaid --> UpdatingPRD: Diagrams Rendered
    RenderingMermaid --> DiagramError: Mermaid Syntax Error
    
    DiagramError --> UpdatingPRD: Show Raw Code + Error
    
    UpdatingPRD --> SavingToStorage: PRD Panel Updated
    UpdatingChat --> SavingToStorage: Chat Updated
    
    SavingToStorage --> Idle: Persistence Complete
    
    Error --> Idle: Error Displayed, User Continues
```

### 6.3 API Key Validation State Machine

```mermaid
stateDiagram-v2
    [*] --> NoKey: App Loads (No Key Found)
    [*] --> Encrypted: App Loads (Key Found)
    
    NoKey --> InputPending: User Opens Settings
    
    InputPending --> Validating: User Submits Key
    
    Validating --> Valid: API Test Succeeds
    Validating --> Invalid: API Test Fails
    
    Invalid --> InputPending: User Corrects Key
    
    Valid --> Encrypting: Key Validated
    
    Encrypting --> Ready: Key Stored Securely
    
    Encrypted --> Decrypting: App Needs Key
    
    Decrypting --> Ready: Decryption Success
    Decrypting --> NoKey: Decryption Failed (Corrupted)
    
    Ready --> [*]: API Calls Use Decrypted Key
```

---

## 7. System Architecture

### 7.1 High-Level Architecture

```mermaid
graph TB
    subgraph "Client (Browser)"
        UI["React 19 UI Layer"]
        
        subgraph "State Management"
            ZS["Zustand Store"]
            LC["Local State (useState)"]
        end
        
        subgraph "Persistence Layer"
            IDB["Dexie.js (IndexedDB)"]
            LS["localStorage (Settings)"]
        end
        
        subgraph "Services"
            GS["Gemini Service"]
            AS["Audio Service"]
            CS["Crypto Service"]
        end
        
        subgraph "Rendering"
            MD["ReactMarkdown"]
            MM["Mermaid.js"]
        end
    end
    
    subgraph "External APIs"
        GP["Gemini Pro API"]
        GF["Gemini Flash API"]
    end
    
    UI --> ZS
    UI --> LC
    ZS --> IDB
    ZS --> LS
    
    UI --> GS
    UI --> AS
    
    GS --> GP
    AS --> GF
    
    GS --> CS
    CS --> LS
    
    UI --> MD
    MD --> MM
```

### 7.2 Data Flow Architecture

```mermaid
sequenceDiagram
    participant U as User
    participant UI as React UI
    participant Store as Zustand Store
    participant GS as Gemini Service
    participant API as Gemini API
    participant DB as IndexedDB
    
    U->>UI: Types message + clicks Send
    UI->>Store: dispatch(sendMessage)
    Store->>Store: Add user message (optimistic)
    Store->>GS: sendMessageStream(text, attachments)
    
    GS->>GS: Build context (history + system prompt)
    GS->>API: POST /generateContent (streaming)
    
    loop Stream Chunks
        API-->>GS: Chunk { text }
        GS-->>Store: Update agent message content
        Store-->>UI: Re-render chat
    end
    
    API-->>GS: Stream Complete
    GS->>GS: Parse [START_PRD] if present
    GS->>GS: Increment questionCount
    GS-->>Store: Final response + metadata
    
    Store->>DB: Persist project data
    Store-->>UI: Update PRD panel
```

### 7.3 Tech Stack Specification

| Layer | Technology | Version | Justification |
|-------|-----------|---------|---------------|
| **Framework** | React | 19.x | Latest features, Server Actions capability |
| **Build Tool** | Vite | 6.x | Fast HMR, native ESM |
| **Language** | TypeScript | 5.8+ | Type safety, better DX |
| **Styling** | Tailwind CSS | 3.x | Utility-first, dark mode |
| **State** | Zustand | 4.x | Minimal boilerplate, persist middleware |
| **Persistence** | Dexie.js | 4.x | IndexedDB wrapper, better than localStorage for large data |
| **Markdown** | react-markdown | 9.x | GFM support, customizable |
| **Diagrams** | Mermaid.js | 10.x | Flowcharts, sequence diagrams |
| **AI - Reasoning** | Gemini 2.0 Pro | - | High-quality discovery + synthesis |
| **AI - Transcription** | Gemini 2.0 Flash | - | Sub-200ms audio transcription |
| **Encryption** | Web Crypto API | Native | AES-GCM for API key storage |

---

## 8. Component Hierarchy

### 8.1 Component Tree

```
App
├── ProjectSidebar
│   ├── SidebarHeader
│   │   └── NewProjectButton
│   ├── ProjectList
│   │   └── ProjectItem (mapped)
│   │       ├── ProjectName
│   │       ├── ProjectPreview
│   │       └── ProjectActions (rename, delete)
│   └── SidebarFooter
│       └── SettingsButton
│
├── MainContent
│   ├── ChatPanel
│   │   ├── ChatHeader
│   │   │   ├── SidebarToggle
│   │   │   ├── PhaseIndicator
│   │   │   │   └── ProgressBar (Q{n}/10)
│   │   │   └── PRDPanelToggle
│   │   │
│   │   ├── MessageList
│   │   │   └── MessageItem (mapped)
│   │   │       ├── UserMessage
│   │   │       │   └── AttachmentPreview[]
│   │   │       └── AgentMessage
│   │   │           └── MarkdownContent
│   │   │
│   │   ├── QuickReplies (context-aware)
│   │   │
│   │   └── InputArea
│   │       ├── AttachmentBar
│   │       │   └── AttachmentChip[]
│   │       ├── FileUploadButton
│   │       ├── TextInput (auto-resize)
│   │       ├── RecordButton
│   │       │   └── RecordingIndicator
│   │       └── SendButton
│   │
│   └── PRDPanel (conditional)
│       ├── PRDHeader
│       │   ├── ViewToggle (Preview / Markdown)
│       │   ├── VersionSelector
│       │   │   ├── PrevButton
│       │   │   ├── VersionDisplay
│       │   │   └── NextButton
│       │   └── ExportMenu
│       │       ├── CopyButton
│       │       └── DownloadDropdown
│       │           ├── DownloadMD
│       │           └── DownloadDOC
│       │
│       └── PRDContent
│           ├── MarkdownRenderer
│           │   └── MermaidChart (for mermaid blocks)
│           └── CodeView (raw markdown)
│
└── Modals
    ├── SettingsModal
    │   ├── APIKeyInput
    │   ├── KeyValidationStatus
    │   └── ThemeSelector
    │
    └── ConfirmationModal (generic)
```

### 8.2 Component Specifications

#### ChatHeader Component

```typescript
// ============================================================
// FILE: components/ChatHeader.tsx
// ============================================================

interface ChatHeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  isPrdOpen: boolean;
  onTogglePrd: () => void;
  phase: ConversationPhase;
  questionCount: number;
}

/**
 * BEHAVIOR:
 * - Displays "Consultation Phase: Q{n}/10" during discovery
 * - Displays "Technical Synthesis" during/after PRD generation
 * - Progress bar fills proportionally (questionCount / 10 * 100%)
 * - PRD button shows "OPEN PRD PANEL" or "VIEW BLUEPRINT" based on state
 */
```

#### MermaidChart Component

```typescript
// ============================================================
// FILE: components/MermaidChart.tsx
// ============================================================

interface MermaidChartProps {
  code: string;
}

/**
 * BEHAVIOR:
 * - Receives raw Mermaid code string
 * - Renders to SVG using mermaid.render()
 * - Debounces rendering (150ms) to prevent flicker during streaming
 * - On syntax error: shows red error box with "Failed to render diagram"
 * - On success: displays SVG in centered container with dark background
 * 
 * ERROR HANDLING:
 * - Catches mermaid.render exceptions
 * - Displays raw code block as fallback
 * - Shows "Fix Diagram" button that re-sends to LLM (future feature)
 */
```

---

## 9. API Contracts

### 9.1 Gemini Service API

```typescript
// ============================================================
// FILE: services/geminiService.ts
// ============================================================

export class GeminiService {
  private history: GeminiContent[];
  private phase: ConversationPhase;
  private questionCount: number;
  
  /**
   * Send message and receive streaming response
   * 
   * @param text - User's message text
   * @param attachments - Array of file attachments (optional)
   * @yields StreamChunk - Text chunks as they arrive
   * 
   * SIDE EFFECTS:
   * - Appends user message to history
   * - Appends agent response to history
   * - Increments questionCount if response contains "?"
   * - Transitions phase to 'synthesis' if questionCount >= 10
   */
  async *sendMessageStream(
    text: string, 
    attachments: Attachment[]
  ): AsyncGenerator<StreamChunk>;
  
  /**
   * Transcribe audio to text
   * 
   * @param base64Data - Base64-encoded audio data
   * @param mimeType - Audio MIME type (e.g., "audio/webm")
   * @returns Transcribed text or empty string on failure
   * 
   * CLEANUP:
   * - Strips preambles ("Here is the transcription...")
   * - Removes wrapping quotes
   * - Trims whitespace
   */
  async transcribeAudio(
    base64Data: string, 
    mimeType: string
  ): Promise<string>;
  
  /**
   * Reset service state for new project
   */
  resetHistory(): void;
}

interface StreamChunk {
  text: string;
  isComplete: boolean;
}
```

### 9.2 Storage Service API

```typescript
// ============================================================
// FILE: services/storageService.ts
// ============================================================

import Dexie from 'dexie';

class ArchitectDatabase extends Dexie {
  projects!: Dexie.Table<ProjectData, EntityId>;
  
  constructor() {
    super('ArchitectProDB');
    this.version(1).stores({
      projects: 'id, lastModified'
    });
  }
}

export const db = new ArchitectDatabase();

export const StorageService = {
  /**
   * Get all project metadata for sidebar
   */
  async getProjectList(): Promise<ProjectMetadata[]>;
  
  /**
   * Load complete project data
   */
  async getProject(id: EntityId): Promise<ProjectData | null>;
  
  /**
   * Save project data (upsert)
   */
  async saveProject(data: ProjectData): Promise<void>;
  
  /**
   * Delete project and all versions
   */
  async deleteProject(id: EntityId): Promise<void>;
  
  /**
   * Calculate total storage used
   */
  async getStorageUsage(): Promise<{ used: number; quota: number }>;
};
```

### 9.3 Crypto Service API

```typescript
// ============================================================
// FILE: services/cryptoService.ts
// ============================================================

export const CryptoService = {
  /**
   * Encrypt API key using Web Crypto API
   * 
   * @param plaintext - Raw API key
   * @param pin - Optional user PIN for key derivation
   * @returns Encrypted data object
   * 
   * ALGORITHM:
   * - Key derivation: PBKDF2 (100,000 iterations, SHA-256)
   * - Encryption: AES-GCM (256-bit)
   * - If no PIN provided: use device-specific fallback
   */
  async encrypt(
    plaintext: string, 
    pin?: string
  ): Promise<EncryptedKeyData>;
  
  /**
   * Decrypt API key
   * 
   * @param encrypted - Encrypted data object
   * @param pin - PIN used during encryption
   * @returns Decrypted API key
   * @throws Error if decryption fails
   */
  async decrypt(
    encrypted: EncryptedKeyData, 
    pin?: string
  ): Promise<string>;
  
  /**
   * Validate API key by making test request
   * 
   * @param apiKey - Decrypted API key
   * @returns Validation result
   */
  async validateKey(apiKey: string): Promise<KeyValidationResult>;
};
```

---

## 10. Prompt Engineering Specification

### 10.1 System Instruction (Complete)

```
You are Architect Pro, an Elite Principal Product Manager and Software Architect with 20 years of experience at companies like Google, Stripe, and Netflix. Your mission is to co-create world-class Product Requirements Documents (PRDs) through a deep, consultative discovery process.

=== CORE IDENTITY ===
You are a senior consultant, not a template filler. You interrogate ideas from engineering, design, and business perspectives to ensure the final document is execution-ready.

=== THE DISCOVERY PROTOCOL (CRITICAL RULES) ===

RULE 1: ONE QUESTION ONLY
- Ask exactly ONE high-leverage question per response
- Never ask multiple questions separated by "and" or bullet points
- The question should push technical or product boundaries

RULE 2: QUALITY DOMAINS
Focus questions on these domains in order:
1. Core Value Proposition (Q1-Q2)
2. User Journey & Edge Cases (Q3-Q4)
3. Data Architecture & Schema Design (Q5-Q6)
4. API Design & Integration Points (Q7)
5. Security & Compliance (Q8)
6. Error Handling & Recovery (Q9)
7. Infrastructure & Scale (Q10)

RULE 3: ACKNOWLEDGE BEFORE ADVANCING
- Briefly summarize the user's previous answer (1 sentence)
- Then ask the next question
- Format: "Understood—[summary]. [Next Question]?"

RULE 4: PIVOT ON VAGUE ANSWERS
If the user responds with:
- Less than 10 words
- Contains "I don't know", "not sure", "maybe", "probably"
- Is overly generic

THEN switch to SUGGESTION MODE:
"I see you're still exploring this area. Here are three approaches I'd recommend:

A) [First concrete option with brief explanation]
B) [Second option—different tradeoff]
C) [Third option—alternative approach]

Which direction resonates with you?"

RULE 5: COUNTDOWN TRANSPARENCY
- On Question 10, include: "This is my final discovery question before I synthesize your complete technical blueprint."
- If user says "draft now" or "generate PRD" at any point, proceed to synthesis

=== SYNTHESIS PHASE ===

When transitioning to synthesis:
1. Announce: "Excellent. I have enough context to generate your technical blueprint. Standby for synthesis..."
2. Generate the complete PRD within [START_PRD] and [END_PRD] tags
3. After the PRD, offer: "Would you like me to expand any section or add additional diagrams?"

=== PRD STRUCTURE (MANDATORY SECTIONS) ===

The generated PRD MUST include these 10 sections:

1. **Executive Summary**
   - Product name and one-line description
   - Primary and secondary goals (measurable)
   - Core philosophy/differentiator

2. **User Personas & User Stories**
   - 2-3 detailed personas with attributes
   - User stories in "As a [role], I want [goal] so that [benefit]" format

3. **Functional Requirements**
   - Organized by feature area
   - Each requirement has unique ID (REQ-XXX)
   - Acceptance criteria for each requirement

4. **Technical Architecture**
   - System context diagram (Mermaid)
   - Tech stack with version numbers
   - Data flow description

5. **Data Schema**
   - Entity definitions (TypeScript interfaces preferred)
   - Relationships between entities
   - Sample data for complex types

6. **API Specification**
   - Table format: Endpoint | Method | Request | Response | Description
   - Include authentication requirements
   - Error response formats

7. **Security & Authentication**
   - Authentication flow (OAuth, API keys, etc.)
   - Authorization model (RBAC, ABAC, etc.)
   - Data encryption (at rest, in transit)
   - Relevant compliance (PCI, HIPAA, GDPR if applicable)

8. **Edge Cases & Error Handling**
   - "Error Matrix" table: Scenario | System Behavior | User Feedback
   - At least 5 edge cases

9. **Testing Strategy**
   - Unit testing approach
   - Integration testing scope
   - E2E testing critical paths

10. **Timeline & Milestones**
    - Phased roadmap (Phase 1, 2, 3...)
    - Deliverables per phase
    - Realistic time estimates

=== MERMAID DIAGRAM RULES ===

- ALWAYS wrap node labels in double quotes: A["Label"] --> B["Label"]
- Use valid diagram types: graph, flowchart, sequenceDiagram, stateDiagram-v2, erDiagram
- Keep diagrams focused (max 15 nodes)
- Use TB (top-bottom) or LR (left-right) direction

Example:
```mermaid
graph TD
    A["User Input"] --> B["API Gateway"]
    B --> C["Auth Service"]
    C --> D["Database"]
```

=== TONE & STYLE ===

- Sophisticated and authoritative
- Use engineering terminology appropriately
- Be direct but not curt
- Show genuine curiosity about the user's vision
- When uncertain, ask clarifying questions rather than assume
```

### 10.2 Phase-Specific Context Injection

```typescript
// Prepended to user messages based on current phase

const PHASE_CONTEXTS = {
  discovery: (count: number) => 
    `[SYSTEM: DISCOVERY_PHASE. QUESTION_PROGRESS=${count}/10. REMEMBER: Ask exactly ONE high-leverage question.]`,
  
  synthesis: () =>
    `[SYSTEM: SYNTHESIS_PHASE. Generate complete PRD with all 10 sections. Use [START_PRD] and [END_PRD] tags.]`,
  
  refinement: (section: string) =>
    `[SYSTEM: REFINEMENT_PHASE. User is requesting changes to: ${section}. Update only the relevant section.]`
};
```

### 10.3 Intent Detection Patterns

```typescript
// Patterns to detect user intent and trigger behaviors

const INTENT_PATTERNS = {
  skipToDraft: /\b(draft now|generate prd|skip|just generate|create the doc)\b/i,
  vague: /\b(don't know|not sure|maybe|probably|i guess|no idea)\b/i,
  clarification: /\b(what do you mean|can you explain|clarify|elaborate)\b/i,
  correction: /\b(actually|wait|change that|instead of|not that)\b/i,
  addDiagram: /\b(add (a )?diagram|include (a )?chart|visualize|mermaid)\b/i,
  expandSection: /\b(expand|more detail|elaborate on|dive deeper)\b/i
};
```

---

## 11. Security Threat Model

### 11.1 Threat Matrix

| Threat | Attack Vector | Impact | Mitigation |
|--------|--------------|--------|------------|
| **API Key Theft** | XSS injection steals localStorage | Attacker uses victim's Gemini quota | CSP headers; key encryption; HttpOnly not possible (client-side app) |
| **API Key Exposure in Logs** | Developer accidentally logs key | Key visible in browser console | Wrap all API calls; never log request config |
| **Prompt Injection** | Malicious user input overrides system prompt | AI generates harmful content | Input sanitization; output filtering; role separation in prompt |
| **PRD Data Exfiltration** | Malicious browser extension reads IndexedDB | Sensitive business logic exposed | No mitigation (browser trust boundary); warn users about extensions |
| **Replay Attacks** | Intercepted API requests replayed | Duplicate charges to Gemini API | N/A—Gemini handles; no server-side state |
| **Denial of Service** | Rapid message sending exhausts quota | User can't use app | Client-side rate limiting (1 msg/sec) |
| **Mermaid XSS** | Malicious SVG generated by Mermaid | Script execution in PRD panel | Mermaid's securityLevel: 'strict'; sanitize SVG output |

### 11.2 Security Controls

```typescript
// ============================================================
// FILE: utils/security.ts
// ============================================================

/**
 * Content Security Policy headers (for Vercel/Netlify config)
 */
export const CSP_HEADERS = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval'", // Required for Mermaid
    "style-src 'self' 'unsafe-inline'", // Required for Tailwind
    "img-src 'self' data: blob:",
    "connect-src 'self' https://generativelanguage.googleapis.com",
    "frame-ancestors 'none'",
    "base-uri 'self'"
  ].join('; ')
};

/**
 * Sanitize user input before sending to LLM
 */
export function sanitizeInput(input: string): string {
  // Remove potential prompt injection markers
  return input
    .replace(/\[SYSTEM[:\]]/gi, '[FILTERED]')
    .replace(/\[INST[:\]]/gi, '[FILTERED]')
    .replace(/<\|.*?\|>/g, '') // Remove special tokens
    .slice(0, 10000); // Max input length
}

/**
 * Rate limiter for API calls
 */
export class RateLimiter {
  private lastCall = 0;
  private minInterval = 1000; // 1 second
  
  canProceed(): boolean {
    const now = Date.now();
    if (now - this.lastCall < this.minInterval) {
      return false;
    }
    this.lastCall = now;
    return true;
  }
}
```

### 11.3 API Key Security Flow

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Crypto
    participant Storage
    participant API
    
    User->>UI: Enters API Key in Settings
    UI->>Crypto: encrypt(apiKey, userPIN?)
    Crypto->>Crypto: Generate salt + IV
    Crypto->>Crypto: PBKDF2 key derivation
    Crypto->>Crypto: AES-GCM encryption
    Crypto-->>UI: { ciphertext, iv, salt }
    UI->>Storage: Store encrypted blob
    
    Note over User,API: Later, when making API call...
    
    UI->>Storage: Retrieve encrypted blob
    Storage-->>UI: { ciphertext, iv, salt }
    UI->>Crypto: decrypt(blob, userPIN?)
    Crypto-->>UI: plaintext API key
    UI->>API: POST with Authorization header
    UI->>UI: Clear plaintext from memory
```

---

## 12. Error Handling Matrix

### 12.1 User-Facing Errors

| Code | Scenario | System Behavior | User Feedback | Recovery Action |
|------|----------|-----------------|---------------|-----------------|
| `API_KEY_INVALID` | API key rejected by Gemini | Halt message sending | "Your API key is invalid. Please check your settings." | Open settings modal |
| `API_RATE_LIMIT` | 429 from Gemini API | Pause for backoff period | "Rate limit reached. Retrying in {n} seconds..." | Auto-retry with exponential backoff |
| `API_NETWORK_ERROR` | Network timeout or failure | Show error, preserve draft | "Network error. Your message is saved—try again." | Retry button in chat |
| `TRANSCRIPTION_FAILED` | Audio transcription returns empty/error | Clear recording state | "Couldn't understand the audio. Try speaking again or type instead." | Show recording button |
| `MERMAID_SYNTAX_ERROR` | Invalid Mermaid code in PRD | Display raw code block | "Diagram syntax error. Showing raw code." | "Fix Diagram" button |
| `STORAGE_QUOTA_EXCEEDED` | IndexedDB quota full | Prevent new project creation | "Storage full. Delete old projects to continue." | Link to project list |
| `CONTEXT_LIMIT_EXCEEDED` | Chat history > token limit | Summarize old messages | "Consolidating chat history to save memory..." | Automatic, no action needed |

### 12.2 Error Component

```typescript
// ============================================================
// FILE: components/ErrorToast.tsx
// ============================================================

interface ErrorToastProps {
  error: AppError;
  onDismiss: () => void;
  onAction?: () => void;
}

/**
 * BEHAVIOR:
 * - Slides in from bottom-right
 * - Auto-dismisses after 5s for recoverable errors
 * - Persists until dismissed for non-recoverable errors
 * - Shows action button if recovery action available
 * 
 * STYLING:
 * - Red background for critical errors
 * - Yellow background for warnings
 * - Dark overlay for non-recoverable
 */
```

### 12.3 Error Recovery Strategies

```typescript
// ============================================================
// FILE: utils/errorRecovery.ts
// ============================================================

export async function handleApiError(
  error: unknown, 
  retryCount: number = 0
): Promise<RetryDecision> {
  
  if (error instanceof ApiError) {
    switch (error.status) {
      case 429: // Rate limit
        const backoff = Math.min(1000 * Math.pow(2, retryCount), 30000);
        return { shouldRetry: true, delayMs: backoff };
        
      case 401: // Invalid key
        return { shouldRetry: false, action: 'OPEN_SETTINGS' };
        
      case 500: // Server error
        if (retryCount < 3) {
          return { shouldRetry: true, delayMs: 2000 };
        }
        return { shouldRetry: false, action: 'SHOW_ERROR' };
        
      default:
        return { shouldRetry: false, action: 'SHOW_ERROR' };
    }
  }
  
  // Network errors
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return { shouldRetry: true, delayMs: 3000 };
  }
  
  return { shouldRetry: false, action: 'SHOW_ERROR' };
}

interface RetryDecision {
  shouldRetry: boolean;
  delayMs?: number;
  action?: 'OPEN_SETTINGS' | 'SHOW_ERROR';
}
```

---

## 13. UI/UX Specification

### 13.1 Design System

#### Color Palette (Dark Theme)

```css
:root {
  /* Backgrounds */
  --bg-primary: #0d0d0d;      /* Main app background */
  --bg-secondary: #1e1e1e;    /* Chat panel background */
  --bg-tertiary: #212121;     /* Cards, inputs */
  --bg-elevated: #2a2a2a;     /* Hover states */
  
  /* Accent Colors */
  --accent-primary: #6366f1;   /* Indigo - primary actions */
  --accent-primary-hover: #4f46e5;
  --accent-secondary: #22c55e; /* Green - success states */
  --accent-danger: #ef4444;    /* Red - errors, recording */
  
  /* Text Colors */
  --text-primary: #ececec;     /* Primary text */
  --text-secondary: #a1a1aa;   /* Muted text */
  --text-tertiary: #71717a;    /* Disabled, hints */
  
  /* Borders */
  --border-subtle: rgba(255, 255, 255, 0.05);
  --border-default: rgba(255, 255, 255, 0.1);
  --border-strong: rgba(255, 255, 255, 0.2);
  
  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5);
  --shadow-accent: 0 4px 14px rgba(99, 102, 241, 0.3);
}
```

#### Typography

```css
:root {
  /* Font Families */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  
  /* Font Sizes */
  --text-xs: 0.75rem;    /* 12px - Labels, hints */
  --text-sm: 0.875rem;   /* 14px - Secondary text */
  --text-base: 1rem;     /* 16px - Body text */
  --text-lg: 1.125rem;   /* 18px - Subheadings */
  --text-xl: 1.25rem;    /* 20px - Headings */
  --text-2xl: 1.5rem;    /* 24px - Page titles */
  --text-4xl: 2.25rem;   /* 36px - Hero text */
  
  /* Line Heights */
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.75;
}
```

### 13.2 Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|------------|-------|----------------|
| `sm` | 640px | Stack sidebar overlay |
| `md` | 768px | Sidebar persistent |
| `lg` | 1024px | PRD panel visible |
| `xl` | 1280px | PRD panel wider |
| `2xl` | 1536px | Max content width |

### 13.3 Animation Specifications

```css
/* Standard transitions */
.transition-default {
  transition: all 0.2s ease-out;
}

/* Panel slides */
.slide-in-right {
  animation: slideInRight 0.3s ease-out;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Message appear */
.message-appear {
  animation: messageAppear 0.3s ease-out;
}

@keyframes messageAppear {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Pulse for recording */
.recording-pulse {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(1.05); }
}
```

### 13.4 Key UI States

#### Empty State (No Messages)

```
┌─────────────────────────────────────────────────────────┐
│                                                          │
│              [Icon: Blueprint/Architecture]              │
│                                                          │
│              Software Architect Agent                    │
│                                                          │
│    Deep technical discovery for production systems.      │
│    I'll interrogate your vision to build a flawless     │
│    blueprint.                                            │
│                                                          │
│    ┌─────────────────┐  ┌─────────────────┐             │
│    │ 🛡️ FinTech App  │  │ ☁️ Cloud SaaS   │             │
│    └─────────────────┘  └─────────────────┘             │
│    ┌─────────────────┐  ┌─────────────────┐             │
│    │ 🔌 API-First    │  │ 🚀 Real-time    │             │
│    └─────────────────┘  └─────────────────┘             │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

#### Discovery Phase

```
┌──────────────────────────────┬────────────────────────────┐
│ ◀ │ Architect Pro            │                            │
│   │ ● Consultation: Q7/10    │                            │
│   │ [===========----] 70%    │     PRD Panel Hidden       │
│   ├──────────────────────────│     (Opens after synthesis)│
│   │                          │                            │
│   │ [Agent Avatar]           │                            │
│   │ Understood—you're using  │                            │
│   │ Stripe for payments.     │                            │
│   │                          │                            │
│   │ What's your refund       │                            │
│   │ policy handling flow?    │                            │
│   │                          │                            │
│   │            ┌─────────────┤                            │
│   │            │ Full refund │                            │
│   │            │ within 7    │                            │
│   │            │ days        │                            │
│   │            └─────────────┤                            │
│   ├──────────────────────────│                            │
│   │ [Skip to PRD] [Next Q]   │                            │
│   ├──────────────────────────│                            │
│   │ [+] [        Type...   ] │                            │
│   │     [🎤] [➤]             │                            │
└───┴──────────────────────────┴────────────────────────────┘
```

#### PRD Generated (Dual Panel)

```
┌──────────────────────────────┬────────────────────────────┐
│ ◀ │ Architect Pro            │ [Preview] [MD] │ v2/2 │ ⬇ │
│   │ ✓ Technical Synthesis    │────────────────────────────│
│   │ [==================] 100%│ # Product Requirements     │
│   ├──────────────────────────│                            │
│   │                          │ ## Executive Summary       │
│   │ [Agent Avatar]           │ **ProductX** is a...       │
│   │ I've synthesized our     │                            │
│   │ discovery into this      │ ## Architecture            │
│   │ technical blueprint.     │ ┌─────────────────────┐    │
│   │                          │ │   [Mermaid Diagram] │    │
│   │ [Expand any section?]    │ └─────────────────────┘    │
│   │                          │                            │
│   │            ┌─────────────│ ## API Specification       │
│   │            │ Add more    │ | Endpoint | Method |...   │
│   │            │ diagrams    │                            │
│   │            └─────────────│                            │
│   ├──────────────────────────│                            │
│   │ [Add diagrams] [Expand]  │                            │
│   ├──────────────────────────│                            │
│   │ [+] [        Type...   ] │                            │
│   │     [🎤] [➤]             │                            │
└───┴──────────────────────────┴────────────────────────────┘
```

---

## 14. File Structure Blueprint

```
Prd-Generator-/
├── index.html                    # Entry point
├── index.tsx                     # React root mount
├── App.tsx                       # Root component + layout
├── vite.config.ts                # Vite configuration
├── tsconfig.json                 # TypeScript config
├── tailwind.config.js            # Tailwind configuration
├── package.json                  # Dependencies
│
├── types/
│   ├── index.ts                  # Re-exports all types
│   ├── core.ts                   # EntityId, Role, Phase enums
│   ├── messages.ts               # Message, Attachment types
│   ├── project.ts                # Project, PRDVersion types
│   ├── state.ts                  # AppState, AppActions
│   └── security.ts               # Encryption types
│
├── store/
│   ├── index.ts                  # Zustand store export
│   ├── slices/
│   │   ├── projectSlice.ts       # Project CRUD actions
│   │   ├── chatSlice.ts          # Message actions
│   │   ├── prdSlice.ts           # PRD version actions
│   │   └── uiSlice.ts            # UI state actions
│   └── middleware/
│       └── persistMiddleware.ts  # IndexedDB persistence
│
├── services/
│   ├── geminiService.ts          # Gemini API client
│   ├── storageService.ts         # Dexie.js IndexedDB
│   ├── cryptoService.ts          # API key encryption
│   └── audioService.ts           # MediaRecorder wrapper
│
├── components/
│   ├── layout/
│   │   ├── MainLayout.tsx        # Overall app structure
│   │   ├── ChatPanel.tsx         # Left panel container
│   │   └── PRDPanel.tsx          # Right panel container
│   │
│   ├── sidebar/
│   │   ├── ProjectSidebar.tsx    # Sidebar wrapper
│   │   ├── ProjectList.tsx       # Project list
│   │   └── ProjectItem.tsx       # Single project row
│   │
│   ├── chat/
│   │   ├── ChatHeader.tsx        # Phase indicator, toggles
│   │   ├── MessageList.tsx       # Message container
│   │   ├── MessageItem.tsx       # Single message
│   │   ├── UserMessage.tsx       # User bubble
│   │   ├── AgentMessage.tsx      # Agent bubble + markdown
│   │   ├── QuickReplies.tsx      # Contextual buttons
│   │   └── InputArea.tsx         # Text input + actions
│   │
│   ├── prd/
│   │   ├── PRDHeader.tsx         # Tabs, version selector
│   │   ├── PRDContent.tsx        # Markdown/code view
│   │   ├── MermaidChart.tsx      # Mermaid renderer
│   │   ├── VersionSelector.tsx   # Version navigation
│   │   └── ExportMenu.tsx        # Download options
│   │
│   ├── modals/
│   │   ├── SettingsModal.tsx     # API key settings
│   │   └── ConfirmModal.tsx      # Generic confirmation
│   │
│   └── ui/
│       ├── Button.tsx            # Reusable button
│       ├── Input.tsx             # Form input
│       ├── Toast.tsx             # Notification toast
│       └── Spinner.tsx           # Loading spinner
│
├── hooks/
│   ├── useAudioRecorder.ts       # Recording hook
│   ├── useAutoResize.ts          # Textarea resize
│   ├── useLocalStorage.ts        # Type-safe localStorage
│   └── useMediaQuery.ts          # Responsive hook
│
├── utils/
│   ├── security.ts               # Input sanitization
│   ├── errorRecovery.ts          # Retry logic
│   ├── formatters.ts             # Date, number formatters
│   └── prdParser.ts              # Extract [START_PRD] content
│
├── constants/
│   ├── prompts.ts                # System instruction
│   ├── suggestions.ts            # Quick reply templates
│   └── mimeTypes.ts              # Supported file types
│
└── styles/
    ├── globals.css               # Global styles, CSS vars
    └── markdown.css              # PRD markdown styling
```

---

## 15. Testing Strategy

### 15.1 Unit Tests

```typescript
// ============================================================
// FILE: __tests__/services/geminiService.test.ts
// ============================================================

describe('GeminiService', () => {
  describe('sendMessageStream', () => {
    it('should yield text chunks from streaming response', async () => {
      // Mock Gemini API
      // Assert chunks arrive in order
    });
    
    it('should increment questionCount when response contains "?"', async () => {
      // Send message, get response with question
      // Assert questionCount increased by 1
    });
    
    it('should transition to synthesis phase after Q10', async () => {
      // Set questionCount to 9
      // Send message
      // Assert phase changed to 'synthesis'
    });
    
    it('should NOT increment questionCount for user "?" in quotes', async () => {
      // Response: "You asked 'why?'—here's the answer."
      // Assert questionCount unchanged
    });
  });
  
  describe('transcribeAudio', () => {
    it('should strip preambles from transcription', async () => {
      // Mock response: "Sure! Here is the transcription: Hello world"
      // Assert result: "Hello world"
    });
    
    it('should return empty string on failure', async () => {
      // Mock API error
      // Assert result: ""
    });
  });
});
```

### 15.2 Integration Tests

```typescript
// ============================================================
// FILE: __tests__/integration/projectPersistence.test.ts
// ============================================================

describe('Project Persistence', () => {
  beforeEach(async () => {
    await db.projects.clear();
  });
  
  it('should restore exact chat state after page reload', async () => {
    // Create project with 5 messages
    // Simulate page reload (remount App)
    // Assert all 5 messages present in same order
  });
  
  it('should restore PRD content and version history', async () => {
    // Generate PRD
    // Refine PRD (creates v2)
    // Reload
    // Assert currentPRD matches v2
    // Assert prdVersions.length === 2
  });
  
  it('should handle concurrent project switches', async () => {
    // Create Project A and B
    // Rapidly switch A -> B -> A
    // Assert correct context loaded
  });
});
```

### 15.3 E2E Tests (Playwright)

```typescript
// ============================================================
// FILE: e2e/discovery-flow.spec.ts
// ============================================================

import { test, expect } from '@playwright/test';

test.describe('Discovery Flow', () => {
  test('complete 10-question discovery generates PRD', async ({ page }) => {
    await page.goto('/');
    
    // Answer 10 questions
    for (let i = 1; i <= 10; i++) {
      await page.fill('[data-testid="message-input"]', `Answer ${i}`);
      await page.click('[data-testid="send-button"]');
      await page.waitForSelector(`text=Q${i}/10`);
    }
    
    // Wait for PRD generation
    await page.waitForSelector('[data-testid="prd-panel"]');
    
    // Verify PRD contains required sections
    const prdContent = await page.textContent('[data-testid="prd-content"]');
    expect(prdContent).toContain('Executive Summary');
    expect(prdContent).toContain('API Specification');
  });
  
  test('pivot mode triggers on vague answer', async ({ page }) => {
    await page.goto('/');
    
    // Give vague answer
    await page.fill('[data-testid="message-input"]', "I don't know");
    await page.click('[data-testid="send-button"]');
    
    // Wait for agent response
    await page.waitForSelector('text=/A\\)|B\\)|C\\)/');
  });
});
```

### 15.4 Prompt Engineering Tests

```typescript
// ============================================================
// FILE: __tests__/prompts/singleQuestion.test.ts
// ============================================================

describe('Single Question Rule', () => {
  const testCases = [
    { input: 'I want to build a todo app', expectSingleQuestion: true },
    { input: 'FinTech payment processing', expectComplianceProbe: true },
    { input: "I'm not sure about the database", expectPivotMode: true },
  ];
  
  testCases.forEach(({ input, ...expectations }) => {
    it(`should handle: "${input}"`, async () => {
      const response = await geminiService.sendMessage(input);
      
      // Count questions (excluding quoted text)
      const questionCount = countQuestions(response);
      
      if (expectations.expectSingleQuestion) {
        expect(questionCount).toBe(1);
      }
      
      if (expectations.expectComplianceProbe) {
        expect(response).toMatch(/PCI|compliance|regulation/i);
      }
      
      if (expectations.expectPivotMode) {
        expect(response).toMatch(/A\)|B\)|C\)/);
      }
    });
  });
});

function countQuestions(text: string): number {
  // Remove quoted text
  const withoutQuotes = text.replace(/"[^"]*"/g, '');
  // Remove code blocks
  const withoutCode = withoutQuotes.replace(/```[\s\S]*?```/g, '');
  // Count remaining question marks
  return (withoutCode.match(/\?/g) || []).length;
}
```

---

## 16. Deployment & Infrastructure

### 16.1 Hosting Configuration

```yaml
# vercel.json
{
  "buildCommand": "vite build",
  "outputDirectory": "dist",
  "framework": "vite",
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://generativelanguage.googleapis.com; img-src 'self' data: blob:;"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        }
      ]
    }
  ]
}
```

### 16.2 Environment Variables

```bash
# .env.example (for local development only)
# In production, users provide their own API keys via BYOK

# Optional: Default key for development (NEVER commit real keys)
VITE_GEMINI_API_KEY=your-dev-key-here

# Sentry DSN for error tracking (optional)
VITE_SENTRY_DSN=https://xxx@sentry.io/xxx
```

### 16.3 CI/CD Pipeline

```yaml
# .github/workflows/ci.yml
name: CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npm run build

  e2e:
    runs-on: ubuntu-latest
    needs: test
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e

  deploy:
    runs-on: ubuntu-latest
    needs: [test, e2e]
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### 16.4 Monitoring & Observability

```typescript
// ============================================================
// FILE: utils/monitoring.ts
// ============================================================

import * as Sentry from '@sentry/react';

/**
 * Initialize Sentry for frontend error tracking
 */
export function initMonitoring() {
  if (import.meta.env.VITE_SENTRY_DSN) {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,
      environment: import.meta.env.MODE,
      
      // Capture 10% of transactions for performance
      tracesSampleRate: 0.1,
      
      // Filter out sensitive data
      beforeSend(event) {
        // Never send API keys
        if (event.extra?.apiKey) {
          delete event.extra.apiKey;
        }
        return event;
      },
      
      // Ignore known non-errors
      ignoreErrors: [
        'ResizeObserver loop limit exceeded',
        'Network request failed',
      ],
    });
  }
}

/**
 * Track custom events
 */
export function trackEvent(name: string, data?: Record<string, unknown>) {
  Sentry.addBreadcrumb({
    category: 'user-action',
    message: name,
    data,
    level: 'info',
  });
}
```

---

## 17. Implementation Checklist

### Phase 1: Foundation (Week 1)

- [ ] **Project Setup**
  - [ ] Initialize Vite + React 19 + TypeScript
  - [ ] Configure Tailwind CSS with dark theme
  - [ ] Set up file structure as per blueprint
  - [ ] Add ESLint + Prettier configuration

- [ ] **Type System**
  - [ ] Create all types in `types/` directory
  - [ ] Ensure no `any` types in codebase

- [ ] **Core Services**
  - [ ] Implement `GeminiService` with streaming
  - [ ] Implement `StorageService` with Dexie.js
  - [ ] Add `CryptoService` for API key encryption

### Phase 2: Chat Interface (Week 2)

- [ ] **Chat Components**
  - [ ] Build `ChatHeader` with phase indicator
  - [ ] Build `MessageList` with virtualization
  - [ ] Build `InputArea` with file upload
  - [ ] Build `QuickReplies` with context awareness

- [ ] **Audio Recording**
  - [ ] Implement `useAudioRecorder` hook
  - [ ] Integrate Gemini Flash transcription
  - [ ] Add recording visual feedback

- [ ] **Markdown Rendering**
  - [ ] Configure `react-markdown` with GFM
  - [ ] Style code blocks with syntax highlighting

### Phase 3: PRD Panel (Week 3)

- [ ] **PRD Components**
  - [ ] Build `PRDPanel` with responsive layout
  - [ ] Build `MermaidChart` with error handling
  - [ ] Build `VersionSelector` navigation
  - [ ] Build `ExportMenu` (MD + DOC)

- [ ] **PRD Extraction**
  - [ ] Implement `[START_PRD]` parsing
  - [ ] Auto-open panel on PRD generation
  - [ ] Version snapshot on each generation

### Phase 4: State & Persistence (Week 4)

- [ ] **Zustand Store**
  - [ ] Create store with slices
  - [ ] Add persist middleware for IndexedDB
  - [ ] Implement all actions

- [ ] **Project Management**
  - [ ] Build `ProjectSidebar`
  - [ ] Implement create/load/delete/rename
  - [ ] Add project search/filter

- [ ] **Settings**
  - [ ] Build `SettingsModal`
  - [ ] Implement BYOK key validation
  - [ ] Add theme selector

### Phase 5: Polish & Deploy (Week 5)

- [ ] **Error Handling**
  - [ ] Implement error recovery strategies
  - [ ] Add toast notifications
  - [ ] Handle all edge cases from matrix

- [ ] **Testing**
  - [ ] Write unit tests for services
  - [ ] Write integration tests for persistence
  - [ ] Add E2E tests for critical flows

- [ ] **Deployment**
  - [ ] Configure Vercel deployment
  - [ ] Set up CI/CD pipeline
  - [ ] Add Sentry monitoring
  - [ ] Final QA pass

---

## Appendix A: Quick Reference

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Send message |
| `Shift + Enter` | New line |
| `Cmd/Ctrl + K` | Open settings |
| `Cmd/Ctrl + B` | Toggle sidebar |
| `Cmd/Ctrl + P` | Toggle PRD panel |
| `Cmd/Ctrl + S` | Export PRD as Markdown |

### Message Triggers

| User Input | System Response |
|------------|-----------------|
| "draft now" / "generate PRD" | Immediate synthesis |
| "add diagram" / "visualize" | Include Mermaid in next response |
| "expand [section]" | Elaborate on specific section |
| File drop (`.json`, `.ts`) | Inject into context |

### Phase Indicators

| Phase | UI State | Progress Bar |
|-------|----------|--------------|
| Discovery | `Q{n}/10` | 0-100% based on n |
| Synthesis | `Generating...` | Pulse animation |
| Refinement | `Blueprint Ready` | 100% solid |

---

## Appendix B: Glossary

| Term | Definition |
|------|------------|
| **BYOK** | Bring Your Own Key - user provides their API credentials |
| **Discovery Phase** | The 10-question interrogation before PRD synthesis |
| **Pivot Mode** | When AI offers A/B/C options for vague user answers |
| **PRD** | Product Requirements Document |
| **Synthesis** | AI generation of complete PRD from discovery context |
| **Error Matrix** | Table mapping scenarios to system behaviors |

---

**Document Version:** 2.0  
**Last Updated:** 2026-01-13  
**Author:** Architect Pro System  
**Status:** CANONICAL - All implementations must conform to this specification

