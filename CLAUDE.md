# Architect Pro — AI Agent Guide

> Universal project guide for all AI coding agents (Claude Code CLI, Antigravity IDE, Cursor, etc.)

## 1. Project Snapshot

**Architect Pro** is an AI-powered PRD (Product Requirements Document) generator. Users go through a 10-question discovery interview with an AI agent, which then synthesizes a production-ready technical document with Mermaid diagrams. Supports multiple LLM providers (Gemini, Claude, OpenAI, Grok) via a "bring your own key" model. Firebase backend with Firestore persistence, auth, and Cloud Functions. Deployed on Firebase Hosting.

## 2. Tech Stack

| Layer | Tech | Version |
|-------|------|---------|
| UI Framework | React | 19.2 |
| Language | TypeScript (strict) | 5.8 |
| Bundler | Vite | 6.2 |
| Styling | Tailwind CSS (CDN) | 4.x |
| Animations | Framer Motion | 12.x |
| 3D | Three.js + R3F + Drei | 0.182 / 9.5 / 10.7 |
| State | Zustand | 5.0 |
| Routing | React Router DOM | 7.12 |
| Backend | Firebase (Auth, Firestore, Functions, Hosting) | 12.9 |
| AI | Gemini (@google/genai), Claude, OpenAI, Grok | — |
| RAG | Pinecone (via Cloud Functions) | — |
| Icons | Lucide React | 0.562 |
| Markdown | react-markdown + remark-gfm | 9.0 / 4.0 |
| Diagrams | Mermaid (CDN global) | 11.x |
| Toasts | react-hot-toast | 2.6 |

## 3. Architecture

```
UI Component
  -> Custom Hook (useAgent, useAuth, useProjects)
    -> Zustand Store (useAppStore)
    -> Service Layer (AgentService, storageService, pineconeService)
      -> LLM Provider (Gemini direct / Claude+OpenAI+Grok via proxy)
      -> Firebase (Firestore / Functions / Auth)
      -> Pinecone (via Cloud Functions)
```

**Rule: Components NEVER call Firebase or external APIs directly.**

### Directory Map

```
/                         # Project root (no src/ prefix)
├── agent/                # AI agent orchestration
│   ├── AgentService.ts   # Core: streaming, RAG, provider selection
│   ├── ConversationManager.ts  # Phase state machine
│   ├── PRDParser.ts      # [START_PRD]/[END_PRD] tag extraction
│   └── prompts/          # System + phase prompts
├── components/
│   ├── 3d/               # Three.js landing page scene
│   ├── auth/             # ProtectedRoute, UserMenu
│   ├── chat/             # ChatInterface, ChatInput, MessageList, ChatHeader
│   ├── dashboard/        # ProjectGrid, DashboardHeader, NewProjectModal
│   ├── layout/           # AppShell (nav wrapper for dashboard/settings)
│   ├── modals/           # Shared modal components
│   ├── prd/              # PRDPreview (export, versions, markdown render)
│   ├── setup/            # VisionForm, TechStackConfig (new project wizard)
│   ├── sidebar/          # ProjectSidebar
│   └── ui/               # Button, GlowButton, SpotlightCard, Avatar, etc.
├── hooks/                # useAgent, useAuth, useFileUpload, useRecording
├── pages/                # LandingPage, AuthPage, DashboardPage, SettingsPage
├── services/
│   ├── providers/        # GeminiProvider, ClaudeProvider, OpenAIProvider, GrokProvider
│   ├── firebaseService.ts
│   ├── storageService.ts # Hybrid localStorage/Firestore backend
│   ├── pineconeService.ts
│   └── userService.ts
├── stores/
│   └── useAppStore.ts    # Single Zustand store (monolith)
├── types/                # chat, prd, project, ui, auth, gemini, providers
├── utils/
│   ├── cn.ts             # clsx + tailwind-merge
│   ├── withRetry.ts      # Exponential backoff retry
│   └── constants/        # api, ui, storage constants
├── styles/               # globals.css, markdown.css, scrollbar.css
├── functions/src/        # Firebase Cloud Functions (Node.js 20)
│   ├── proxyLLM.ts       # CORS proxy for Claude + OpenAI
│   ├── queryPRDContext.ts # Pinecone RAG query
│   ├── embedAndStore.ts  # Pinecone PRD indexing
│   └── utils/            # rateLimiter, pineconeClient, chunkPRD
├── App.tsx               # Workspace layout (sidebar + chat + PRD panel)
├── AppRouter.tsx          # Route definitions (lazy-loaded)
├── index.tsx              # React root
└── index.html            # Tailwind config, Mermaid init, fonts (IMPORTANT)
```

## 4. Coding Conventions

### TypeScript
- Strict mode always. No `any` unless documented with `// TODO: type this`
- `const` over `let`, never `var`
- Early returns over nested if/else
- Optional chaining (`?.`) and nullish coalescing (`??`)
- Descriptive names. No single-letter vars except in `.map()` / `.filter()` callbacks

### Import Order
```typescript
// 1. React & core libs
// 2. Third-party (framer-motion, react-hot-toast, lucide-react)
// 3. Internal services, stores, hooks
// 4. Components
// 5. Types (use `import type`)
// 6. Utils, constants
// 7. Styles
```

### Components
- One component per file, < 150 lines (decompose if larger)
- Named exports (default exports only for page components)
- Accept `className` prop
- Handle all states: loading, error, empty, success
- Mobile-first responsive: base -> sm -> md -> lg -> xl
- Use `cn()` for conditional classes, never string concatenation

### Naming
- Components: `PascalCase.tsx`
- Hooks: `useXxx.ts`
- Services: `xxxService.ts`
- Types: `PascalCase.ts`
- Constants: `SCREAMING_SNAKE_CASE`
- Cloud Functions: `camelCase`

### Zustand
- Single store (`useAppStore`) — do NOT split without migration plan
- Subscribe selectively: `useAppStore((s) => s.user)` not `useAppStore()`
- Actions defined inside the store
- Always include `isLoading` and `error` states

### Firebase
- All Firestore ops go through the service layer
- Use `serverTimestamp()` for all timestamp fields
- Cloud Functions: one function per file, export from `index.ts`
- Current functions use **v1 SDK** (`firebase-functions`), NOT v2

### Styling
- Tailwind utility classes only, no custom CSS unless unavoidable
- Use `cn()` utility (clsx + twMerge) for conditional classes
- Design tokens defined in `index.html` inline Tailwind config (NOT tailwind.config.js)

## 5. Key Patterns

### New Component
```typescript
import { memo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';

interface Props { className?: string; /* ... */ }

export const MyComponent = memo(({ className, ...props }: Props) => {
  return (
    <motion.div
      className={cn('base-classes', className)}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
    >
      {/* content */}
    </motion.div>
  );
});
MyComponent.displayName = 'MyComponent';
```

### Custom Hook
```typescript
export function useMyHook() {
  const data = useAppStore((s) => s.data);
  const setData = useAppStore((s) => s.setData);

  const doSomething = useCallback(async () => {
    try {
      const result = await myService.fetch();
      setData(result);
    } catch (error) {
      toast.error('Failed to fetch');
    }
  }, [setData]);

  return { data, doSomething };
}
```

### Cloud Function (v1 — match existing code)
```typescript
import * as functions from 'firebase-functions';

export const myFunction = functions
  .runWith({ timeoutSeconds: 60, memory: '256MB' })
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Auth required');
    }
    // validate data, implement, return result
  });
```

### AI Provider (implements LLMProvider interface)
```typescript
// Services use withRetry() for exponential backoff
// Stream via async generators yielding StreamChunk
// Gemini: direct browser calls via @google/genai
// Claude/OpenAI/Grok: proxied through proxyLLM Cloud Function
```

## 6. Task Delegation Strategy

### Agent Tiers

| Tier | Model | Use For |
|------|-------|---------|
| **Opus** | claude-opus-4-6 | Architecture, security, CLAUDE.md, multi-file refactors, store changes, Firestore rules |
| **Sonnet** | claude-sonnet-4-6 | UI components, hooks, services, types, exports, tests, single-file features |
| **Haiku** | claude-haiku-4-5 | Formatting, JSDoc, import fixes, trivial renames, single-line changes |

### Never Delegate (Opus Only)
- `stores/useAppStore.ts` — complex side effects, single source of truth
- `firestore.rules` — security critical
- `functions/src/proxyLLM.ts` rate limiting — security critical
- `CLAUDE.md` — requires cross-codebase judgment

### Antigravity IDE Coordination
- This file (`CLAUDE.md`) is read automatically by the IDE agent
- Use `// AI: [instruction]` inline comments to give the IDE agent targeted context within a file
- For multi-file tasks, reference this file's architecture section
- The IDE agent can handle any Sonnet-tier task listed above

### Claude Code CLI Delegation
When spawning subagents, always:
1. Specify the exact file(s) to modify
2. Include the relevant pattern from Section 5
3. Specify which existing dependencies to use (don't install new ones without approval)
4. Reference the design tokens from `index.html` for any styling work

## 7. Critical Gotchas

1. **Tailwind config is in `index.html`** (lines 10-57), NOT in `tailwind.config.js`. All custom colors (`terminal-green`, `forge-bg`, etc.) are defined there via CDN script.
2. **Mermaid is a CDN global** (`window.mermaid`). Never import mermaid as a local module — it will conflict.
3. **Cloud Functions use v1 SDK** (`import * as functions from 'firebase-functions'`). The `.cursor/rules` templates show v2 patterns but actual code is v1. Don't mix.
4. **The store is a monolith** — `useAppStore.ts` has all state and actions. The rules say "one store per domain" but reality is one store. Don't split without a plan.
5. **`storageService` is a singleton** — switches between localStorage and Firestore based on auth state. New data types with different access rules (e.g., shared PRDs) should use Firestore directly via `firebaseService`.
6. **No `src/` prefix** — files are at root level (`components/`, `hooks/`, etc.), not inside a `src/` directory.
7. **React 19** — uses the new JSX transform. No need for `import React from 'react'` in components.

## 8. Commands

```bash
# Development
npm run dev              # Start Vite dev server (localhost:5173)
npm run build            # Production build to dist/

# Deployment
npm run deploy:hosting   # Build + deploy frontend to Firebase Hosting
npm run deploy:functions # Build + deploy Cloud Functions
npm run deploy           # Build + deploy everything

# Firebase
firebase deploy --only firestore:rules  # Deploy security rules only
firebase emulators:start                # Local emulators

# Pinecone
npm run setup:pinecone   # Initialize Pinecone index
```

## 9. Known Issues

- [ ] `prdVersions` Firestore create rule allows any authenticated user (security gap at `firestore.rules:43`)
- [ ] `PRDPreview.tsx` uses `alert()` for clipboard feedback — should use `toast.success()`
- [ ] `DashboardPage.tsx` uses `window.confirm()` for delete — should use a modal
- [ ] Word export is a fake HTML blob renamed as `.doc` — needs real `.docx` via `docx` library
- [ ] Token usage logging is console-only (`withRetry.ts:117` TODO)
- [ ] No tests exist (unit or E2E)
- [ ] Landing page has no mobile navigation
- [ ] `BuildingBlocks.tsx` missing `prefers-reduced-motion` check

## 10. Environment Variables

### Frontend (`.env`)
```
GEMINI_API_KEY=           # Required — Gemini API key
FIREBASE_API_KEY=         # For auth/persistence (optional, falls back to localStorage)
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
FIREBASE_MEASUREMENT_ID=
USE_FIREBASE_EMULATORS=false
```

### Cloud Functions (`functions/.env`)
```
PINECONE_API_KEY=         # For RAG
OPENAI_API_KEY=           # For embeddings (text-embedding-3-small)
```

## 11. Conversation Flow (Core Feature)

```
discovery (Q1-10) -> drafting -> refinement
```

1. User sends message via `ChatInput`
2. `useAgent.sendMessage()` resolves LLM provider + optional RAG context from Pinecone
3. `AgentService.sendMessageStream()` yields chunks via async generator
4. Chunks append to Zustand store in real-time (`appendStreamChunk`)
5. On completion, `PRDParser` looks for `[START_PRD]`/`[END_PRD]` tags
6. If PRD found: opens PRD panel, saves version, optionally embeds in Pinecone
7. Auto-saved to Firestore (or localStorage if unauthenticated)
