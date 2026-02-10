# Architect Pro — Portfolio Project Breakdown

> **One-liner:** AI-powered Product Requirements Document (PRD) generator that turns product ideas into engineering-grade specs through a structured 10-question discovery conversation, with multi-model LLM support and Firebase backend.

---

## 1. Project Overview

**Name:** Architect Pro (PRD Generator)  
**Role:** Full-stack / AI application  
**Duration:** Multi-phase build (spec-driven)  
**Live demo:** *(add your hosted URL)*  
**Repo:** *(add your repo URL)*  

### Problem
- Product managers and founders spend days writing PRDs that are still vague or incomplete.
- Generic AI tools produce shallow, single-pass docs without deep technical discovery.
- Teams need specs that include API contracts, data schemas, security, and diagrams—not just bullet lists.

### Solution
Architect Pro acts as a **consultative AI product architect**. Instead of one-shot generation, it runs a **phased discovery protocol**: asks one high-leverage question at a time (up to 10), accumulates context, then synthesizes a full PRD with mandatory sections (executive summary, personas, requirements, architecture, API spec, security, error handling, testing, timeline). Users can switch LLM providers mid-conversation, attach files/images, use voice input, and export Markdown or view live-rendered Mermaid diagrams.

### Value Proposition (for portfolio)
- **Full-stack:** React 19 + TypeScript frontend, Firebase (Auth, Firestore, Cloud Functions), optional RAG (Pinecone).
- **AI/LLM integration:** Multi-provider abstraction (Gemini, Claude, OpenAI, Grok), streaming, phase-aware prompts, PRD extraction from tagged responses.
- **Product thinking:** Designed around a detailed spec (state machines, error matrix, BYOK, pivot mode for vague answers).
- **Production patterns:** Service layer, typed APIs, Firestore rules, CORS proxy for Claude/OpenAI, hybrid persistence (Firestore vs localStorage).

---

## 2. Tech Stack (Detailed)

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 19.2, TypeScript 5.8, Vite 6.2 | SPA, strict types, fast HMR |
| **Styling** | Tailwind CSS 4.1, Radix UI, Framer Motion 12 | Utility-first UI, animations |
| **State** | Zustand 5 | Global state (projects, chat, PRD, phase, API keys) |
| **Routing** | React Router DOM 7.12 | Landing, Auth, Dashboard, Settings, workspace |
| **Auth & DB** | Firebase Auth, Cloud Firestore | Email/password + Google; projects, messages, metadata |
| **Backend** | Firebase Cloud Functions (Node 20, TypeScript) | `proxyLLM`, `queryPRDContext`, `embedAndStore` |
| **LLM** | Google Gemini, Anthropic Claude, OpenAI, xAI Grok | Multi-model via provider registry; BYOK |
| **Markdown** | react-markdown, remark-gfm, Mermaid 11, react-syntax-highlighter | PRD preview, diagrams, code blocks |
| **Optional RAG** | Pinecone, OpenAI Embeddings | Semantic search over PRD chunks (Cloud Function) |
| **3D / polish** | Three.js, React Three Fiber, Drei | Landing 3D “building blocks” and visual flair |

---

## 3. Architecture

### High-level flow
1. **User** starts a project (vision + optional tech stack) → **Chat** with phase-aware agent (discovery → drafting → refinement).
2. **Agent layer** (`AgentService`, `ConversationManager`, `PRDParser`) builds prompts, calls the active **LLM provider** (Gemini direct or Claude/OpenAI via **proxy**), streams response, parses `[START_PRD]...[END_PRD]`, updates phase/question count.
3. **Zustand store** holds messages, PRD content, versions, phase, provider selection; **storage service** persists to Firestore (when authenticated) or localStorage.
4. **PRD panel** renders Markdown + Mermaid; version history and export (e.g. copy, download MD).

### Service layer pattern
- **Component → Hook → Service → Firebase/API.**  
- Components never call Firebase or LLM directly.  
- `useAgent` wraps `AgentService` and syncs with the store; `useAuth`, `useProjects`, `useRecording`, `useFileUpload` encapsulate auth, projects, recording, attachments.

### Key directories
- **`agent/`** — `AgentService` (orchestration), `ConversationManager` (phase/question count), `PRDParser` (extract PRD from response), `prompts/` (system prompt, phase prompts, structure/guidelines).
- **`services/`** — `firebaseService`, `storageService` (Firestore vs localStorage), `pineconeService` (RAG), `providers/` (Gemini, Claude, OpenAI, Grok + registry).
- **`stores/`** — `useAppStore` (Zustand: projects, messages, PRD, phase, UI, API keys).
- **`functions/`** — `proxyLLM` (CORS bypass for Claude/OpenAI), `queryPRDContext` (Pinecone RAG), `embedAndStore` (chunk + embed PRDs).
- **`components/`** — chat (ChatInterface, MessageList, ChatInput, QuickReplies), prd (PRDPreview + Mermaid), auth, dashboard, setup (VisionForm, TechStackConfig), ui primitives.
- **`hooks/`** — `useAgent`, `useAuth`, `useProjects`, `useRecording`, `useFileUpload`.
- **`types/`** — `Message`, `Attachment`, `ProjectMetadata`, `ProjectData`, `PRDVersion`, `ConversationPhase`, `GeminiContent`, etc.

---

## 4. Features (Portfolio Bullets)

- **Phased discovery workflow** — Guided phases: Discovery (Q1–Q10), Drafting, Refinement. Phase context injected into prompts; question count and “single question” rule enforced via prompts.
- **Multi-model LLM support** — Switch between Gemini, Claude, OpenAI, Grok per conversation. Provider registry + unified message format; Claude/OpenAI via Firebase Callable `proxyLLM` (BYOK, no keys on server).
- **Live PRD preview** — Right-hand panel with Markdown render, Mermaid diagrams, syntax-highlighted code blocks; version selector and revert.
- **Streaming responses** — Token-by-token streaming from all providers; optimistic UI updates and PRD extraction when stream completes.
- **Voice input** — Record audio → transcribe via Gemini (or current provider) → text into input.
- **File attachments** — Images/PDFs as inline content; text files (e.g. `.json`, `.md`) parsed and sent as context.
- **Project management** — Multiple projects, sidebar list, create/rename/delete; persistence in Firestore (per user) or localStorage.
- **Firebase Auth** — Email/password and Google sign-in; protected routes and Firestore rules (user-scoped `projects`, `messages`, `prdVersions`).
- **Optional RAG** — Pinecone index of PRD chunks; `queryPRDContext` embeds query (OpenAI), filters by tech stack/industry, returns top chunks for injection into agent context during drafting/refinement.
- **Export** — Copy PRD to clipboard; download as Markdown (and optional Word if implemented).
- **New project flow** — Vision form + tech stack config (frontend, backend, database, hosting) before opening chat.

---

## 5. Technical Highlights (For “How I built it”)

### Agent & prompts
- **Single source of truth for behavior:** System prompt enforces “one question only,” quality domains (value prop → user journey → data → API → security → errors → infra), pivot mode for vague answers (“A/B/C options”), and PRD structure with `[START_PRD]` / `[END_PRD]` tags.
- **Phase-aware context:** `getPhaseContext(phase, questionCount)` prepends instructions (e.g. “DISCOVERY_PHASE, QUESTION_PROGRESS=7/10”) so the model stays in protocol.
- **PRD parsing:** `PRDParser` uses regex to extract content between tags; chat display shows a short summary instead of the full PRD block.

### Multi-provider design
- **`LLMProvider` interface:** `streamMessage({ text, attachments, history, systemInstruction, temperature, model, apiKey })` and optional `transcribeAudio`.
- **ProviderRegistry** singleton; Gemini and Grok called from client; Claude and OpenAI via `proxyLLM` (user’s API key passed in request body, validated only for format; no server-side key storage).
- **Unified message format** for history; conversion from Firestore/Gemini-style content for each provider.

### Persistence
- **Hybrid storage:** If Firebase is configured and user is logged in, projects and messages go to Firestore (`projects/{id}`, subcollections as needed); otherwise localStorage. Same app store API; backend chosen at runtime.
- **Firestore rules:** Users can read/write only their own `users/{userId}` and `projects` where `userId` matches; `prdVersions` scoped to project ownership.

### Frontend
- **Zustand:** One main store (`useAppStore`) with slices for auth, projects, messages, PRD, phase, UI, API keys; selective subscriptions to avoid unnecessary re-renders.
- **Mermaid:** Lazy-rendered in `PRDPreview` with debounce, error state for invalid syntax, `dangerouslySetInnerHTML` for SVG (Mermaid security level considered).
- **3D landing:** React Three Fiber + Drei for “building blocks” and particle/terminal effects (Framer Motion, Tailwind) for a distinctive landing experience.

### Backend (Cloud Functions)
- **proxyLLM:** Callable; validates auth, provider (claude | openai), model, messages, apiKey; forwards to Anthropic or OpenAI SDK; returns text (or error); 300s timeout, 512MB.
- **queryPRDContext:** Callable; embeds query with OpenAI, queries Pinecone with optional tech/industry filters, returns top-k chunks.
- **embedAndStore:** Chunk PRD (e.g. by section), embed with OpenAI, upsert into Pinecone (namespace for tenant/index).

---

## 6. Data Model (Summary)

- **User:** Firebase Auth `uid`; optional profile in `users/{userId}`.
- **Project:** `id`, `name`, `lastModified`, `preview`, `userId`; list in sidebar.
- **Project data (in Firestore or localStorage):** `messages`, `prdContent`, `prdHistory` (versions), `history` (GeminiContent for API), `phase`, metadata (e.g. `questionCount`, `completedSections`).
- **Message:** `id`, `role` (user/agent), `content`, `timestamp`, optional `attachments` (inline data or text).
- **PRD version:** snapshot of `prdContent` with timestamp, trigger (synthesis/refinement), optional `questionCount`/word count.

---

## 7. Security & Reliability

- **BYOK:** API keys stored client-side (e.g. in Zustand, not in repo); proxy forwards user key per request; no server-side key persistence.
- **Auth:** All Callable functions check `context.auth`; Firestore rules enforce `userId` on projects and subcollections.
- **Input:** Phase context and user text concatenated; no raw user input used as system prompt (structured phase prefix only).
- **Errors:** Store holds `error` state; UI shows toasts or inline messages; retry/backoff possible for transient API errors.

---

## 8. What I’d Say in an Interview

- “I built an AI PRD generator that doesn’t just do one-shot generation—it runs a **10-question discovery protocol** so the final doc has real depth. Phase and question count are first-class state, and the system prompt enforces a single-question rule and pivot mode for vague answers.”
- “The app supports **four LLM providers** (Gemini, Claude, OpenAI, Grok) behind a single interface. Claude and OpenAI are called through a **Firebase Callable proxy** so we don’t hit CORS; the user’s API key is sent per request and never stored on the server.”
- “Persistence is **hybrid**: when the user is logged in we use Firestore with strict rules; when they’re not, we fall back to localStorage so the app still works. The same Zustand store and storage service API sit on top of both.”
- “I added **optional RAG** with Pinecone: we chunk and embed PRDs in a Cloud Function, then during drafting we query by user message and optional tech stack and inject the top chunks into the agent context.”
- “The frontend follows a **service layer**: components talk to hooks, hooks to services, services to Firebase or LLM. That made it straightforward to add new providers and to test agent logic without touching the UI.”

---

## 9. Possible Next Steps (If Asked)

- Add OpenRouter (or other gateway) for more models behind the same provider interface.
- Word export for PRD (e.g. docx from Markdown).
- Rate limiting and usage tracking (e.g. per user or per key) in the proxy.
- E2E tests (e.g. Playwright) for discovery flow and PRD generation.
- Optional encryption for API keys (e.g. Web Crypto) and PIN entry before use.

---

## 10. Screenshots / Demo Script (For Portfolio)

1. **Landing:** 3D blocks + feature grid + CTA to sign in or try.
2. **Auth:** Email/password or Google.
3. **Dashboard:** Empty state “New project” or grid of existing projects.
4. **New project:** Vision + tech stack form.
5. **Chat:** Left panel with phase indicator (e.g. “Q7/10”), messages, quick replies; right panel (when PRD exists) with rendered Markdown and Mermaid.
6. **Model selector:** Dropdown to switch provider/model mid-session.
7. **Settings:** API key inputs per provider, validation.
8. **Export:** Copy / Download PRD as Markdown.

---

## 11. Repo / Deployment Notes

- **Scripts:** `npm run dev`, `npm run build`, `npm run preview`; `deploy:functions` for Cloud Functions.
- **Env:** `GEMINI_API_KEY`, `FIREBASE_*` for client; Firebase project on Blaze for Functions; optional Pinecone + OpenAI for RAG.
- **Firebase:** `firebase deploy --only firestore:rules,functions,hosting` (or split) for production.

Use this doc as the “Project breakdown” or “Case study” section on your portfolio page. Shorten or expand bullets depending on space (e.g. “Technical highlights” and “What I’d say in an interview” are good for tailoring to role).
