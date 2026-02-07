# Architect Pro

**AI-powered Product Requirements Document (PRD) generator** that transforms product ideas into comprehensive, engineering-grade specifications through a conversational discovery process.

Built with React 19, TypeScript, Firebase, and multi-model LLM support (Gemini, Claude, OpenAI, Grok).

---

## Features

- **Conversational Discovery** -- An AI agent asks targeted, one-at-a-time questions to deeply understand your product before generating anything
- **Multi-Model Support** -- Switch between Google Gemini, Anthropic Claude, OpenAI GPT-4o, and xAI Grok mid-conversation
- **Phased Workflow** -- Guided phases: Discovery, Prioritization, Drafting, and Refinement
- **Live PRD Preview** -- Side-by-side panel with rendered Markdown, Mermaid diagrams, and syntax-highlighted code blocks
- **Version History** -- Track and compare PRD iterations as the document evolves
- **Project Management** -- Multiple projects with sidebar navigation, rename, and delete
- **Voice Input** -- Record audio messages with automatic transcription via Gemini
- **File Attachments** -- Upload images and documents as context for the AI
- **Firebase Auth** -- Email/password and Google sign-in with Firestore persistence
- **Cloud Functions Proxy** -- Server-side LLM proxy for providers that block browser CORS (Claude, OpenAI)

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 4 |
| **State Management** | Zustand |
| **Routing** | React Router 7 |
| **Auth & Database** | Firebase Auth, Cloud Firestore |
| **Cloud Functions** | Firebase Functions (Node.js 20) |
| **LLM Providers** | Google Gemini, Anthropic Claude, OpenAI, xAI Grok |
| **UI Components** | Radix UI, Lucide Icons, Framer Motion |
| **Markdown** | react-markdown, remark-gfm, Mermaid diagrams |

---

## Project Structure

```
├── agent/                  # AI agent layer
│   ├── AgentService.ts     #   Orchestrates LLM calls, streaming, PRD parsing
│   ├── ConversationManager.ts  #   Phase tracking, question counting
│   ├── PRDParser.ts        #   Extracts PRD content from LLM responses
│   ├── prompts/            #   System prompt, phase prompts, reference docs
│   └── types.ts            #   Agent-specific types
│
├── components/             # React UI components
│   ├── auth/               #   ProtectedRoute, UserMenu
│   ├── chat/               #   ChatInterface, MessageList, ChatInput, etc.
│   ├── prd/                #   PRDPreview panel
│   ├── setup/              #   VisionForm, TechStackConfig (new project flow)
│   ├── sidebar/            #   ProjectSidebar
│   └── ui/                 #   Shared primitives (Button, Avatar, ModelSelector)
│
├── hooks/                  # React hooks
│   ├── useAgent.ts         #   Bridge between UI and AgentService
│   ├── useAuth.ts          #   Firebase authentication
│   ├── useRecording.ts     #   Audio recording for voice input
│   └── useFileUpload.ts    #   File attachment handling
│
├── pages/                  # Page-level route components
│   ├── LandingPage.tsx     #   Marketing landing page
│   ├── AuthPage.tsx        #   Login / sign-up
│   ├── DashboardPage.tsx   #   Project overview grid
│   └── SettingsPage.tsx    #   API keys, model prefs, profile
│
├── services/               # External service integrations
│   ├── firebase.ts         #   Firebase init (Auth, Firestore, Functions)
│   ├── storageService.ts   #   Project persistence (Firestore + localStorage fallback)
│   ├── pineconeService.ts  #   RAG context retrieval (optional)
│   └── providers/          #   Multi-model LLM provider system
│       ├── types.ts        #     LLMProvider interface, UnifiedMessage
│       ├── GeminiProvider.ts   # Google Gemini (direct client-side)
│       ├── ClaudeProvider.ts   # Anthropic Claude (via Cloud Function proxy)
│       ├── OpenAIProvider.ts   # OpenAI (via Cloud Function proxy)
│       ├── GrokProvider.ts     # xAI Grok (direct client-side)
│       └── index.ts        #     ProviderRegistry singleton
│
├── store/                  # State management
│   └── useAppStore.ts      #   Zustand store (projects, messages, settings)
│
├── types/                  # TypeScript type definitions
│   ├── auth.ts             #   AuthUser, AuthState
│   ├── chat.ts             #   Message, Attachment, Role
│   ├── gemini.ts           #   GeminiContent, UnifiedMessage, converters
│   ├── prd.ts              #   PRDVersion, PrdSection
│   ├── project.ts          #   ProjectMetadata, TechStack, ProjectVision
│   └── ui.ts               #   ConversationPhase, SidebarState
│
├── utils/                  # Utilities
│   ├── cn.ts               #   Tailwind class merge helper
│   └── constants/          #   API config, model catalog, UI constants
│
├── styles/                 # Global CSS
│   ├── globals.css         #   Tailwind base + custom properties
│   ├── markdown.css        #   PRD markdown rendering styles
│   └── scrollbar.css       #   Custom scrollbar styles
│
├── functions/              # Firebase Cloud Functions (backend)
│   ├── src/index.ts        #   proxyLLM, queryPRDContext, embedAndStore
│   ├── package.json        #   Separate deps (Anthropic SDK, OpenAI SDK, Pinecone)
│   └── tsconfig.json       #   CommonJS target for Cloud Functions runtime
│
├── App.tsx                 # Workspace layout (chat + PRD panel + sidebar)
├── AppRouter.tsx           # Route definitions
├── index.tsx               # React entry point
├── firebase.json           # Firebase project configuration
├── firestore.rules         # Firestore security rules
└── vite.config.ts          # Vite build configuration
```

---

## Prerequisites

- **Node.js** 20+ and npm
- **Firebase project** on the [Blaze (pay-as-you-go) plan](https://console.firebase.google.com/) -- required for Cloud Functions
- **Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey) (required)
- **Claude / OpenAI / Grok API keys** (optional -- for multi-model support)

---

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd Prd-Generator-
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

```env
# Required
GEMINI_API_KEY=your-gemini-api-key

# Required for auth, project persistence, and multi-model proxy
FIREBASE_API_KEY=your-firebase-api-key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abc123
```

### 3. Firebase setup

Enable the following in the [Firebase Console](https://console.firebase.google.com/):

1. **Authentication** > Sign-in method > Enable **Email/Password** and **Google**
2. **Cloud Firestore** > Create database > Start in **test mode** (or deploy the included rules)

Install Cloud Functions dependencies:

```bash
cd functions && npm install && cd ..
```

Deploy backend:

```bash
npx firebase login
npx firebase deploy --only firestore:rules
npx firebase deploy --only functions
```

### 4. Run locally

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server on port 3000 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npx firebase deploy --only functions` | Deploy Cloud Functions |
| `npx firebase deploy --only firestore:rules` | Deploy Firestore security rules |
| `npx firebase deploy --only hosting` | Deploy frontend to Firebase Hosting |

---

## Architecture

```mermaid
flowchart TD
    subgraph ui ["Frontend (React + Vite)"]
        Pages["Pages (Landing, Auth, Dashboard, Settings)"]
        Chat["ChatInterface"]
        PRD["PRDPreview"]
        ModelSel["ModelSelector"]
    end

    subgraph state ["State Layer"]
        Store["Zustand Store"]
        Hooks["useAgent / useAuth"]
    end

    subgraph agent ["Agent Layer"]
        AgentSvc["AgentService"]
        ConvMgr["ConversationManager"]
        PRDParse["PRDParser"]
    end

    subgraph providers ["Provider Layer"]
        Registry["ProviderRegistry"]
        Gemini["GeminiProvider"]
        Claude["ClaudeProvider"]
        OpenAI["OpenAIProvider"]
        Grok["GrokProvider"]
    end

    subgraph backend ["Firebase Cloud Functions"]
        Proxy["proxyLLM"]
        RAG["queryPRDContext"]
    end

    subgraph external ["External APIs"]
        GeminiAPI["Gemini API"]
        AnthropicAPI["Anthropic API"]
        OpenAIAPI["OpenAI API"]
        GrokAPI["xAI Grok API"]
    end

    Chat --> Hooks --> AgentSvc
    ModelSel --> Store
    AgentSvc --> Registry
    Registry --> Gemini --> GeminiAPI
    Registry --> Claude --> Proxy --> AnthropicAPI
    Registry --> OpenAI --> Proxy --> OpenAIAPI
    Registry --> Grok --> GrokAPI
```

---

## Multi-Model Support

Users add their own API keys in **Settings > API Keys**. The app routes requests through the appropriate provider:

| Provider | Routing | Models |
|---|---|---|
| **Google Gemini** | Direct (client-side) | gemini-3-pro-preview, gemini-3-flash-preview |
| **Anthropic Claude** | Cloud Function proxy | claude-sonnet-4, claude-haiku-3.5, claude-opus-4 |
| **OpenAI** | Cloud Function proxy | gpt-4o, gpt-4o-mini, o1, o3-mini |
| **xAI Grok** | Direct (client-side) | grok-3, grok-3-mini |

Claude and OpenAI require the Cloud Function proxy because their APIs block direct browser requests (CORS).

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `FIREBASE_API_KEY` | For auth/persistence | Firebase Web API key |
| `FIREBASE_AUTH_DOMAIN` | For auth/persistence | Firebase Auth domain |
| `FIREBASE_PROJECT_ID` | For auth/persistence | Firebase project ID |
| `FIREBASE_STORAGE_BUCKET` | For auth/persistence | Firebase Storage bucket |
| `FIREBASE_MESSAGING_SENDER_ID` | For auth/persistence | Firebase sender ID |
| `FIREBASE_APP_ID` | For auth/persistence | Firebase app ID |
| `USE_FIREBASE_EMULATORS` | No | Set `true` to use local emulators |

---

## License

MIT
