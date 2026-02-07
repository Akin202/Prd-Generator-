# Architect Pro — Frontend Specification

> **Agent Target:** Gemini 3 Pro  
> **Focus Area:** UI/UX Design, React Components, Styling, Animations  
> **Companion Document:** `BACKEND_SPEC.md` (handled by Claude Opus 4.5)

---

## Quick Context

You are building the **frontend layer** of **Architect Pro**, an AI-powered PRD generation tool. This document contains everything you need to build beautiful, responsive, accessible UI components.

**Your responsibilities:**
- React components and their visual implementation
- Tailwind CSS styling and dark theme
- Animations and micro-interactions
- Responsive layouts and breakpoints
- Mermaid diagram rendering
- User input handling (text, audio recording UI, file upload UI)

**NOT your responsibility (handled by Backend Spec):**
- API calls to Gemini
- IndexedDB persistence logic
- State management (Zustand store logic)
- Encryption/security services
- Prompt engineering

---

## Table of Contents

1. [Design System](#1-design-system)
2. [Component Hierarchy](#2-component-hierarchy)
3. [Layout Architecture](#3-layout-architecture)
4. [Component Specifications](#4-component-specifications)
5. [Animation Library](#5-animation-library)
6. [Responsive Behavior](#6-responsive-behavior)
7. [Empty & Loading States](#7-empty--loading-states)
8. [Icon System](#8-icon-system)
9. [Accessibility Requirements](#9-accessibility-requirements)
10. [File Structure](#10-file-structure)

---

## 1. Design System

### 1.1 Color Palette (Dark Theme — Primary)

```css
/* ============================================================
   FILE: styles/globals.css
   ============================================================ */

:root {
  /* === BACKGROUNDS === */
  --bg-void: #0a0a0a;          /* Deepest black - app edges */
  --bg-primary: #0d0d0d;       /* Main app background */
  --bg-secondary: #1e1e1e;     /* Chat panel background */
  --bg-tertiary: #212121;      /* Cards, elevated surfaces */
  --bg-elevated: #2a2a2a;      /* Hover states, modals */
  --bg-input: #18181b;         /* Input fields */
  
  /* === ACCENT COLORS === */
  --accent-primary: #6366f1;    /* Indigo - primary actions */
  --accent-primary-hover: #4f46e5;
  --accent-primary-muted: rgba(99, 102, 241, 0.15);
  --accent-primary-glow: rgba(99, 102, 241, 0.4);
  
  --accent-success: #22c55e;    /* Green - success states */
  --accent-success-muted: rgba(34, 197, 94, 0.15);
  
  --accent-danger: #ef4444;     /* Red - errors, recording */
  --accent-danger-muted: rgba(239, 68, 68, 0.15);
  --accent-danger-glow: rgba(239, 68, 68, 0.4);
  
  --accent-warning: #f59e0b;    /* Amber - warnings */
  
  /* === TEXT COLORS === */
  --text-primary: #ececec;      /* Primary text */
  --text-secondary: #a1a1aa;    /* Muted text */
  --text-tertiary: #71717a;     /* Disabled, hints */
  --text-inverse: #0d0d0d;      /* Text on light backgrounds */
  
  /* === BORDERS === */
  --border-subtle: rgba(255, 255, 255, 0.05);
  --border-default: rgba(255, 255, 255, 0.1);
  --border-strong: rgba(255, 255, 255, 0.2);
  --border-accent: rgba(99, 102, 241, 0.5);
  
  /* === SHADOWS === */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.5);
  --shadow-xl: 0 20px 40px rgba(0, 0, 0, 0.6);
  --shadow-accent: 0 4px 20px rgba(99, 102, 241, 0.3);
  --shadow-danger: 0 4px 20px rgba(239, 68, 68, 0.3);
  
  /* === GRADIENTS === */
  --gradient-subtle: linear-gradient(180deg, rgba(255,255,255,0.02) 0%, transparent 100%);
  --gradient-accent: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  --gradient-danger: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
}
```

### 1.2 Typography

```css
:root {
  /* === FONT FAMILIES === */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', 'SF Mono', Consolas, monospace;
  --font-display: 'Inter', sans-serif; /* For headings */
  
  /* === FONT SIZES === */
  --text-2xs: 0.625rem;   /* 10px - Micro labels */
  --text-xs: 0.75rem;     /* 12px - Labels, hints */
  --text-sm: 0.875rem;    /* 14px - Secondary text */
  --text-base: 1rem;      /* 16px - Body text */
  --text-lg: 1.125rem;    /* 18px - Subheadings */
  --text-xl: 1.25rem;     /* 20px - Section headings */
  --text-2xl: 1.5rem;     /* 24px - Page titles */
  --text-3xl: 1.875rem;   /* 30px - Hero small */
  --text-4xl: 2.25rem;    /* 36px - Hero text */
  
  /* === FONT WEIGHTS === */
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
  --font-black: 900;
  
  /* === LINE HEIGHTS === */
  --leading-none: 1;
  --leading-tight: 1.25;
  --leading-snug: 1.375;
  --leading-normal: 1.5;
  --leading-relaxed: 1.625;
  --leading-loose: 2;
  
  /* === LETTER SPACING === */
  --tracking-tighter: -0.05em;
  --tracking-tight: -0.025em;
  --tracking-normal: 0;
  --tracking-wide: 0.025em;
  --tracking-wider: 0.05em;
  --tracking-widest: 0.1em;
}
```

### 1.3 Spacing Scale

```css
/* Tailwind-compatible spacing values */
:root {
  --space-0: 0;
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */
}
```

### 1.4 Border Radius

```css
:root {
  --radius-none: 0;
  --radius-sm: 0.25rem;    /* 4px - Small elements */
  --radius-md: 0.5rem;     /* 8px - Buttons */
  --radius-lg: 0.75rem;    /* 12px - Cards */
  --radius-xl: 1rem;       /* 16px - Larger cards */
  --radius-2xl: 1.5rem;    /* 24px - Modals, panels */
  --radius-3xl: 2rem;      /* 32px - Hero elements */
  --radius-full: 9999px;   /* Pills, avatars */
}
```

---

## 2. Component Hierarchy

```
App
├── ProjectSidebar (280px fixed width)
│   ├── SidebarHeader
│   │   ├── Logo + "Architect Pro"
│   │   └── NewProjectButton (icon only)
│   ├── ProjectList (scrollable)
│   │   └── ProjectItem[] (mapped)
│   │       ├── ProjectIcon (first letter avatar)
│   │       ├── ProjectInfo
│   │       │   ├── ProjectName (truncated)
│   │       │   └── ProjectPreview (2 lines max)
│   │       └── ProjectActions (hover reveal)
│   │           ├── RenameButton
│   │           └── DeleteButton
│   └── SidebarFooter
│       └── SettingsButton
│
├── MainContent (flex-1)
│   ├── ChatPanel
│   │   ├── ChatHeader (sticky top)
│   │   │   ├── SidebarToggle (hamburger)
│   │   │   ├── PhaseIndicator
│   │   │   │   ├── PhaseDot (pulsing during discovery)
│   │   │   │   ├── PhaseLabel ("Consultation: Q5/10")
│   │   │   │   └── ProgressBar (animated fill)
│   │   │   └── PRDToggleButton
│   │   │
│   │   ├── MessageArea (scrollable, flex-1)
│   │   │   ├── EmptyState (conditional)
│   │   │   │   ├── HeroIcon
│   │   │   │   ├── WelcomeText
│   │   │   │   └── SuggestionCards (2x2 grid)
│   │   │   │
│   │   │   └── MessageList (conditional)
│   │   │       └── MessageItem[] (mapped)
│   │   │           ├── UserMessage (right-aligned)
│   │   │           │   ├── MessageBubble (indigo bg)
│   │   │           │   └── AttachmentPills[] (if any)
│   │   │           │
│   │   │           └── AgentMessage (left-aligned)
│   │   │               ├── AgentAvatar (icon)
│   │   │               └── MessageContent
│   │   │                   └── MarkdownRenderer
│   │   │                       └── MermaidChart (for diagrams)
│   │   │
│   │   ├── QuickReplies (above input, conditional)
│   │   │   └── QuickReplyChip[] (horizontal scroll)
│   │   │
│   │   └── InputArea (sticky bottom)
│   │       ├── AttachmentBar (conditional)
│   │       │   └── AttachmentChip[]
│   │       │       ├── FileIcon/Preview
│   │       │       └── RemoveButton
│   │       │
│   │       └── InputRow
│   │           ├── FileUploadButton (+)
│   │           ├── TextInput (auto-resize textarea)
│   │           ├── RecordButton (microphone)
│   │           │   └── RecordingIndicator (overlay)
│   │           └── SendButton (arrow up)
│   │
│   └── PRDPanel (conditional, slide-in from right)
│       ├── PRDHeader (sticky)
│       │   ├── ViewToggle
│       │   │   ├── PreviewTab
│       │   │   └── MarkdownTab
│       │   ├── VersionSelector
│       │   │   ├── PrevButton
│       │   │   ├── VersionLabel ("v2/3")
│       │   │   └── NextButton
│       │   └── ExportActions
│       │       ├── CopyButton
│       │       └── DownloadDropdown
│       │           ├── DownloadMD
│       │           └── DownloadDOC
│       │
│       └── PRDContent (scrollable)
│           ├── MarkdownView (when preview mode)
│           │   └── ReactMarkdown
│           │       └── MermaidChart[] (code blocks)
│           │
│           └── CodeView (when markdown mode)
│               └── Pre > Code (styled)
│
└── Modals (portal)
    ├── SettingsModal
    │   ├── ModalHeader
    │   ├── APIKeySection
    │   │   ├── KeyInput (password type)
    │   │   ├── ValidationStatus
    │   │   └── SaveButton
    │   └── PreferencesSection
    │       └── ThemeToggle
    │
    └── ConfirmModal (generic)
        ├── ModalContent
        │   ├── Icon
        │   ├── Title
        │   └── Description
        └── ModalActions
            ├── CancelButton
            └── ConfirmButton
```

---

## 3. Layout Architecture

### 3.1 Main Layout Grid

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Viewport (100vw × 100vh)                      │
├──────────────┬──────────────────────────────────────────────────────┤
│              │                                                       │
│   Sidebar    │                    Main Content                       │
│   (280px)    │                    (flex-1)                           │
│              │                                                       │
│  [Projects]  │  ┌─────────────────────────┬────────────────────────┐│
│              │  │                         │                        ││
│              │  │     Chat Panel          │      PRD Panel         ││
│              │  │     (flex-1)            │      (450-700px)       ││
│              │  │                         │                        ││
│              │  │   [Messages]            │   [PRD Content]        ││
│              │  │                         │                        ││
│              │  │   [Input]               │   [Version History]    ││
│              │  │                         │                        ││
│              │  └─────────────────────────┴────────────────────────┘│
│              │                                                       │
└──────────────┴──────────────────────────────────────────────────────┘
```

### 3.2 Layout Implementation

```tsx
// ============================================================
// FILE: App.tsx - Layout Structure
// ============================================================

const App = () => {
  return (
    <div className="flex h-screen w-full bg-[#0d0d0d] text-[#ececec] overflow-hidden">
      {/* Sidebar */}
      <ProjectSidebar 
        className={cn(
          "w-[280px] shrink-0 border-r border-white/5",
          "transition-transform duration-300 ease-out",
          !isSidebarOpen && "-translate-x-full absolute lg:relative lg:translate-x-0"
        )}
      />
      
      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Chat Panel */}
        <div className={cn(
          "flex flex-col h-full bg-[#1e1e1e]",
          "transition-all duration-300",
          isPrdOpen ? "flex-1" : "w-full"
        )}>
          <ChatPanel />
        </div>
        
        {/* PRD Panel (conditional) */}
        {isPrdOpen && (
          <div className={cn(
            "border-l border-zinc-800 bg-[#0d0d0f]",
            "w-[450px] lg:w-[500px] xl:w-[700px]",
            "animate-in slide-in-from-right duration-300"
          )}>
            <PRDPanel />
          </div>
        )}
      </main>
    </div>
  );
};
```

### 3.3 Z-Index Stack

```css
/* Z-index layering system */
:root {
  --z-base: 0;
  --z-sticky: 10;       /* Sticky headers */
  --z-sidebar: 20;      /* Sidebar overlay on mobile */
  --z-dropdown: 30;     /* Dropdown menus */
  --z-modal-backdrop: 40;
  --z-modal: 50;        /* Modal content */
  --z-toast: 60;        /* Toast notifications */
  --z-tooltip: 70;      /* Tooltips */
}
```

---

## 4. Component Specifications

### 4.1 ChatHeader

```tsx
// ============================================================
// FILE: components/chat/ChatHeader.tsx
// ============================================================

interface ChatHeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  isPrdOpen: boolean;
  onTogglePrd: () => void;
  phase: 'discovery' | 'synthesis' | 'refinement' | 'complete';
  questionCount: number; // 0-10
}

/**
 * VISUAL STRUCTURE:
 * ┌────────────────────────────────────────────────────────┐
 * │ [≡]  Architect Pro                    [VIEW BLUEPRINT] │
 * │      ● Consultation Phase: Q7/10                       │
 * ├────────────────────────────────────────────────────────┤
 * │ [████████████░░░░░░░░░] 70%                            │
 * └────────────────────────────────────────────────────────┘
 * 
 * STATES:
 * - Discovery: Indigo pulsing dot, "Consultation Phase: Q{n}/10"
 * - Synthesis: Loading spinner, "Generating Blueprint..."
 * - Refinement: Green solid dot, "Technical Synthesis"
 * - Complete: Green checkmark, "Blueprint Complete"
 * 
 * STYLING:
 * - Height: 72px (header) + 2px (progress bar)
 * - Background: bg-[#1e1e1e]/80 backdrop-blur-xl
 * - Border bottom: border-white/5
 * - Progress bar: Indigo fill with glow shadow
 */

// Phase indicator dot colors
const PHASE_DOTS = {
  discovery: 'bg-indigo-500 animate-pulse',
  synthesis: 'bg-amber-500 animate-spin', // Use spinner icon instead
  refinement: 'bg-green-500',
  complete: 'bg-green-500',
};

// Phase labels
const PHASE_LABELS = {
  discovery: (q: number) => `Consultation Phase: Q${q}/10`,
  synthesis: () => 'Generating Blueprint...',
  refinement: () => 'Technical Synthesis',
  complete: () => 'Blueprint Complete',
};
```

### 4.2 MessageItem

```tsx
// ============================================================
// FILE: components/chat/MessageItem.tsx
// ============================================================

interface MessageItemProps {
  role: 'user' | 'agent';
  content: string;
  attachments?: Attachment[];
  isStreaming?: boolean;
}

/**
 * USER MESSAGE:
 * ┌─────────────────────────────────────────┐
 *                              ┌────────────┤
 *                              │ User text  │
 *                              │ here...    │
 *                              └────────────┘
 *                              [📎 file.json]
 * 
 * STYLING:
 * - Align: right
 * - Max width: 85%
 * - Background: bg-indigo-600
 * - Border radius: rounded-2xl rounded-tr-none
 * - Shadow: shadow-lg shadow-indigo-600/10
 * - Padding: px-5 py-3.5
 * - Text: text-[15px] text-white leading-relaxed
 * 
 * AGENT MESSAGE:
 * ┌─────────────────────────────────────────┐
 * │ [⚡]  Agent response with **markdown**  │
 * │       and `code blocks` rendered        │
 * │                                         │
 * │       ┌─────────────────────────┐       │
 * │       │   [Mermaid Diagram]     │       │
 * │       └─────────────────────────┘       │
 * └─────────────────────────────────────────┘
 * 
 * STYLING:
 * - Align: left
 * - Avatar: 40x40px, rounded-2xl, bg-zinc-800
 * - Icon: Lightning bolt, text-indigo-500
 * - Content: flex-1, no explicit background
 * - Text: text-[16px] text-zinc-100 leading-relaxed
 * - Markdown: prose prose-invert
 */

// Animation on appear
const MESSAGE_ANIMATION = "animate-in slide-in-from-bottom-2 duration-300";

// Streaming indicator (when content is empty)
const StreamingDots = () => (
  <div className="flex gap-2">
    <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce" />
    <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce [animation-delay:0.2s]" />
    <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce [animation-delay:0.4s]" />
  </div>
);
```

### 4.3 InputArea

```tsx
// ============================================================
// FILE: components/chat/InputArea.tsx
// ============================================================

/**
 * VISUAL STRUCTURE:
 * ┌─────────────────────────────────────────────────────────┐
 * │ [file.json ✕] [image.png ✕]                            │  <- Attachment bar
 * ├─────────────────────────────────────────────────────────┤
 * │ [+]  Type your message here...              [🎤] [↑]  │  <- Input row
 * └─────────────────────────────────────────────────────────┘
 * 
 * OUTER CONTAINER:
 * - Background: bg-zinc-800/80 backdrop-blur-xl
 * - Border radius: rounded-[32px]
 * - Border: border-white/10
 * - Focus state: focus-within:border-indigo-500/50
 * - Shadow: shadow-2xl
 * - Padding: p-2
 * 
 * FILE UPLOAD BUTTON (+):
 * - Size: 48px (p-4)
 * - Icon: Plus sign
 * - Color: text-zinc-400 hover:text-white
 * - Hover: hover:bg-white/5 rounded-full
 * 
 * TEXTAREA:
 * - Min height: 48px
 * - Max height: 240px (auto-resize)
 * - Background: transparent
 * - Text: text-[16px] text-white
 * - Placeholder: text-zinc-500
 * 
 * RECORD BUTTON:
 * - Size: 44px (p-3.5)
 * - Default: text-zinc-400 hover:text-white
 * - Recording: text-red-500 bg-red-500/15 scale-110
 * - Recording glow: shadow-[0_0_25px_rgba(239,68,68,0.4)]
 * - Ping animation when recording
 * 
 * SEND BUTTON:
 * - Size: 44px (p-3.5)
 * - Disabled: bg-zinc-700/50 text-zinc-500
 * - Enabled: bg-indigo-600 text-white shadow-xl shadow-indigo-600/30
 * - Hover: hover:scale-105
 * - Active: active:scale-95
 */

// Recording overlay
const RecordingIndicator = () => (
  <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[11px] px-4 py-2 rounded-2xl font-black uppercase tracking-widest whitespace-nowrap shadow-2xl animate-in zoom-in-95 fade-in">
    Recording...
  </div>
);
```

### 4.4 MermaidChart

```tsx
// ============================================================
// FILE: components/prd/MermaidChart.tsx
// ============================================================

interface MermaidChartProps {
  code: string;
}

/**
 * RENDERING BEHAVIOR:
 * 1. Receives raw Mermaid code string
 * 2. Debounces render (150ms) to prevent flicker during streaming
 * 3. Uses mermaid.render() to generate SVG
 * 4. Displays SVG in styled container
 * 
 * CONTAINER STYLING:
 * - Background: bg-zinc-900/50
 * - Padding: p-6
 * - Border radius: rounded-xl
 * - Border: border-zinc-800
 * - Margin: my-6
 * - Overflow: overflow-x-auto
 * - Content alignment: flex justify-center
 * - Shadow: shadow-inner
 * 
 * LOADING STATE:
 * - Height: h-24
 * - Background: bg-zinc-900/30 rounded-xl
 * - Text: "Generating diagram..." text-zinc-700 text-xs
 * - Animation: animate-pulse
 * 
 * ERROR STATE:
 * - Background: bg-red-900/10
 * - Border: border-red-500/30
 * - Text: "Failed to render diagram. Syntax might be incomplete."
 * - Text style: text-red-400 text-xs font-mono
 * - Show raw code as fallback
 * 
 * MERMAID THEME:
 * - Dark theme to match app
 * - Font: Inter
 */

// Mermaid initialization config
const MERMAID_CONFIG = {
  theme: 'dark',
  themeVariables: {
    primaryColor: '#6366f1',
    primaryTextColor: '#ececec',
    primaryBorderColor: '#3730a3',
    lineColor: '#71717a',
    secondaryColor: '#1e1e1e',
    tertiaryColor: '#0d0d0d',
    fontFamily: 'Inter, sans-serif',
  },
  flowchart: {
    curve: 'basis',
    padding: 20,
  },
  securityLevel: 'strict',
};
```

### 4.5 ProjectSidebar

```tsx
// ============================================================
// FILE: components/sidebar/ProjectSidebar.tsx
// ============================================================

/**
 * VISUAL STRUCTURE:
 * ┌─────────────────────────────────┐
 * │ [Logo] Architect Pro       [+] │  <- Header (h-16)
 * ├─────────────────────────────────┤
 * │                                 │
 * │ ┌─────────────────────────────┐ │
 * │ │ [P] Project Name            │ │  <- Active (bg-white/5)
 * │ │     Last message preview... │ │
 * │ └─────────────────────────────┘ │
 * │                                 │
 * │ ┌─────────────────────────────┐ │
 * │ │ [O] Other Project       [...│ │  <- Hover shows actions
 * │ │     Preview text here...    │ │
 * │ └─────────────────────────────┘ │
 * │                                 │
 * │           (scrollable)          │
 * │                                 │
 * ├─────────────────────────────────┤
 * │ [⚙] Settings                   │  <- Footer (h-14)
 * └─────────────────────────────────┘
 * 
 * SIDEBAR CONTAINER:
 * - Width: 280px (w-[280px])
 * - Background: bg-[#0d0d0d]
 * - Border right: border-r border-white/5
 * - Height: h-full
 * - Display: flex flex-col
 * 
 * HEADER:
 * - Height: h-16
 * - Padding: px-4
 * - Border bottom: border-b border-white/5
 * - Logo: 24x24px icon
 * - Title: text-sm font-bold text-white
 * - New button: w-8 h-8 rounded-lg hover:bg-white/5
 * 
 * PROJECT ITEM:
 * - Padding: px-3 py-3
 * - Border radius: rounded-xl
 * - Hover: hover:bg-white/5
 * - Active: bg-white/5 border-l-2 border-indigo-500
 * - Icon: 32x32 rounded-lg bg-indigo-600/20 text-indigo-400
 * - Name: text-sm font-medium text-white truncate
 * - Preview: text-xs text-zinc-500 line-clamp-1
 * - Actions (on hover): opacity-0 group-hover:opacity-100
 * 
 * FOOTER:
 * - Height: h-14
 * - Border top: border-t border-white/5
 * - Settings button: full width, text-left
 */
```

### 4.6 PRDPanel

```tsx
// ============================================================
// FILE: components/prd/PRDPanel.tsx
// ============================================================

/**
 * HEADER STRUCTURE:
 * ┌─────────────────────────────────────────────────────────┐
 * │ [Live Doc][Markdown]   [◀ v2/3 ▶]   [Copy] [Download ▼]│
 * └─────────────────────────────────────────────────────────┘
 * 
 * TAB TOGGLE:
 * - Container: bg-zinc-900/50 p-1 rounded-lg border-zinc-800
 * - Active tab: bg-zinc-700 text-white shadow-sm rounded-md
 * - Inactive tab: text-zinc-500 hover:text-zinc-300
 * - Font: text-xs font-semibold
 * - Padding: px-3 py-1.5
 * 
 * VERSION SELECTOR:
 * - Container: bg-zinc-900/50 p-1 rounded-lg border-zinc-800
 * - Arrows: w-4 h-4, text-zinc-400 hover:bg-zinc-800
 * - Disabled: opacity-20 cursor-not-allowed
 * - Version label: "Version" text-[10px] text-zinc-500 uppercase
 * - Version number: text-xs font-bold text-indigo-400
 * 
 * COPY BUTTON:
 * - Style: outline variant
 * - Height: h-8
 * - Font: text-xs
 * 
 * DOWNLOAD BUTTON:
 * - Style: primary variant
 * - Background: bg-indigo-600 hover:bg-indigo-700
 * - Shadow: shadow-lg shadow-indigo-600/20
 * - Dropdown arrow: w-3 h-3 ml-1.5
 * 
 * DROPDOWN MENU:
 * - Position: absolute right-0 mt-2
 * - Width: w-52
 * - Background: bg-[#18181b]
 * - Border: border-zinc-800 rounded-xl
 * - Shadow: shadow-2xl
 * - Animation: animate-in fade-in zoom-in-95 duration-100
 * - Item: px-4 py-3 hover:bg-zinc-800
 * - Icon: w-4 h-4 text-zinc-500
 * 
 * EMPTY STATE:
 * - Centered vertically (h-[60vh])
 * - Icon: 80x80 rounded-3xl bg-zinc-900 border-zinc-800
 * - Title: "Blueprint Empty" text-lg font-medium text-zinc-400
 * - Subtitle: text-sm text-zinc-500 max-w-xs
 */
```

### 4.7 SettingsModal

```tsx
// ============================================================
// FILE: components/modals/SettingsModal.tsx
// ============================================================

/**
 * MODAL OVERLAY:
 * - Background: bg-black/60 backdrop-blur-sm
 * - Animation: animate-in fade-in duration-200
 * - Centered: flex items-center justify-center
 * 
 * MODAL CONTAINER:
 * - Width: w-full max-w-md
 * - Background: bg-[#18181b]
 * - Border: border-zinc-800
 * - Border radius: rounded-2xl
 * - Shadow: shadow-2xl
 * - Animation: animate-in zoom-in-95 duration-200
 * 
 * HEADER:
 * - Padding: px-6 py-4
 * - Border bottom: border-b border-zinc-800
 * - Title: text-lg font-semibold text-white
 * - Close button: absolute right-4 top-4
 * 
 * API KEY SECTION:
 * - Label: text-sm font-medium text-zinc-300
 * - Description: text-xs text-zinc-500
 * - Input: bg-zinc-900 border-zinc-700 rounded-lg
 * - Input placeholder: "sk-..." text-zinc-600
 * - Validation icon: checkmark (green) or X (red)
 * 
 * VALIDATION STATES:
 * - Idle: No icon
 * - Validating: Spinner icon
 * - Valid: Green checkmark, "API key valid" text-green-400
 * - Invalid: Red X, "Invalid API key" text-red-400
 * 
 * SAVE BUTTON:
 * - Full width
 * - Background: bg-indigo-600
 * - Disabled: opacity-50 cursor-not-allowed
 */
```

---

## 5. Animation Library

### 5.1 Tailwind Animation Utilities

```css
/* ============================================================
   FILE: tailwind.config.js - Animation Extensions
   ============================================================ */

module.exports = {
  theme: {
    extend: {
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'fade-out': 'fadeOut 0.2s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'slide-out-right': 'slideOutRight 0.3s ease-out',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
        'slide-in-up': 'slideInUp 0.3s ease-out',
        'slide-in-down': 'slideInDown 0.3s ease-out',
        'zoom-in': 'zoomIn 0.2s ease-out',
        'zoom-out': 'zoomOut 0.2s ease-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounceSubtle 1s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideOutRight: {
          '0%': { transform: 'translateX(0)', opacity: '1' },
          '100%': { transform: 'translateX(100%)', opacity: '0' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideInUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        zoomIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        zoomOut: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '100%': { transform: 'scale(0.95)', opacity: '0' },
        },
        bounceSubtle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-3px)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(99, 102, 241, 0.5)' },
        },
      },
    },
  },
};
```

### 5.2 Animation Usage Examples

```tsx
// Message appear animation
<div className="animate-in slide-in-from-bottom-2 duration-300">
  <MessageItem {...props} />
</div>

// PRD panel slide in
<div className="animate-in slide-in-from-right duration-300">
  <PRDPanel />
</div>

// Modal zoom in
<div className="animate-in fade-in zoom-in-95 duration-200">
  <ModalContent />
</div>

// Recording pulse
<button className={isRecording ? 'animate-pulse' : ''}>
  <MicrophoneIcon />
</button>

// Typing indicator
<div className="flex gap-2">
  <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce" />
  <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce [animation-delay:0.2s]" />
  <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce [animation-delay:0.4s]" />
</div>

// Progress bar fill
<div 
  className="h-full bg-indigo-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
  style={{ width: `${progress}%` }}
/>
```

---

## 6. Responsive Behavior

### 6.1 Breakpoint System

| Breakpoint | Width | Description |
|------------|-------|-------------|
| `default` | <640px | Mobile: Sidebar overlay, PRD panel hidden |
| `sm` | ≥640px | Small mobile: Same as default |
| `md` | ≥768px | Tablet: Sidebar toggle persists |
| `lg` | ≥1024px | Desktop: PRD panel visible, dual panel |
| `xl` | ≥1280px | Large desktop: Wider PRD panel (700px) |
| `2xl` | ≥1536px | Extra large: Max content constraints |

### 6.2 Responsive Rules

```tsx
// ============================================================
// Sidebar Behavior
// ============================================================

// Mobile (<1024px): Sidebar is overlay, hidden by default
// Desktop (≥1024px): Sidebar is persistent

const sidebarClasses = cn(
  "w-[280px] h-full bg-[#0d0d0d] border-r border-white/5",
  "transition-transform duration-300 ease-out",
  
  // Mobile: absolute, off-screen when closed
  "fixed inset-y-0 left-0 z-20 lg:relative lg:z-0",
  !isSidebarOpen && "-translate-x-full lg:translate-x-0"
);

// Mobile backdrop (click to close)
{!isSidebarOpen && (
  <div 
    className="fixed inset-0 bg-black/50 z-10 lg:hidden"
    onClick={closeSidebar}
  />
)}

// ============================================================
// PRD Panel Behavior
// ============================================================

// <1024px: PRD panel is full-screen takeover
// ≥1024px: PRD panel is side-by-side

const prdPanelClasses = cn(
  "border-l border-zinc-800 bg-[#0d0d0f]",
  
  // Mobile: full screen
  "fixed inset-0 z-30",
  "lg:relative lg:inset-auto lg:z-0",
  
  // Desktop: fixed width
  "lg:w-[450px] xl:w-[500px] 2xl:w-[700px]",
  
  // Animation
  "animate-in slide-in-from-right duration-300"
);

// Mobile close button (only visible <1024px)
<button className="lg:hidden absolute top-4 right-4">
  <XIcon />
</button>

// ============================================================
// Chat Content Max Width
// ============================================================

const chatContentClasses = cn(
  "mx-auto w-full px-4 sm:px-6",
  "max-w-3xl" // 768px max content width
);

// ============================================================
// Suggestion Cards Grid
// ============================================================

const suggestionGridClasses = cn(
  "grid gap-4 w-full max-w-2xl mx-auto",
  "grid-cols-1 sm:grid-cols-2" // Stack on mobile, 2x2 on tablet+
);
```

### 6.3 Mobile-Specific Considerations

```tsx
// Initial sidebar state based on screen size
useEffect(() => {
  if (window.innerWidth < 1024) {
    setIsSidebarOpen(false);
  }
}, []);

// Close sidebar on project select (mobile)
const handleProjectSelect = (id: string) => {
  loadProject(id);
  if (window.innerWidth < 1024) {
    setIsSidebarOpen(false);
  }
};

// Touch-friendly hit targets (min 44px)
const touchTargetClasses = "min-h-[44px] min-w-[44px]";

// Disable body scroll when mobile sidebar/modal open
useEffect(() => {
  if (isSidebarOpen && window.innerWidth < 1024) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
}, [isSidebarOpen]);
```

---

## 7. Empty & Loading States

### 7.1 Empty Chat State

```tsx
// ============================================================
// FILE: components/chat/EmptyState.tsx
// ============================================================

/**
 * STRUCTURE:
 * ┌─────────────────────────────────────────────────────────┐
 * │                                                          │
 * │              ┌────────────────────────┐                  │
 * │              │        [Icon]          │                  │
 * │              └────────────────────────┘                  │
 * │                                                          │
 * │              Software Architect Agent                    │
 * │                                                          │
 * │    Deep technical discovery for production systems.      │
 * │    I'll interrogate your vision to build a flawless     │
 * │    blueprint.                                            │
 * │                                                          │
 * │    ┌─────────────────┐  ┌─────────────────┐             │
 * │    │ 🛡️ FinTech App  │  │ ☁️ Cloud SaaS   │             │
 * │    └─────────────────┘  └─────────────────┘             │
 * │    ┌─────────────────┐  ┌─────────────────┐             │
 * │    │ 🔌 API-First    │  │ 🚀 Real-time    │             │
 * │    └─────────────────┘  └─────────────────┘             │
 * │                                                          │
 * └─────────────────────────────────────────────────────────┘
 * 
 * ICON CONTAINER:
 * - Size: p-5 (80x80 with padding)
 * - Background: bg-indigo-600/10
 * - Border: border border-indigo-500/20
 * - Border radius: rounded-3xl
 * - Icon: w-12 h-12 text-indigo-500
 * 
 * TITLE:
 * - Font: text-4xl font-bold text-white
 * - Tracking: tracking-tight
 * - Margin bottom: mb-4
 * 
 * SUBTITLE:
 * - Font: text-zinc-400 text-lg font-light
 * - Max width: max-w-lg
 * - Line height: leading-relaxed
 * - Margin bottom: mb-12
 * 
 * SUGGESTION CARD:
 * - Background: bg-white/5 hover:bg-white/10
 * - Border: border border-white/5
 * - Border radius: rounded-2xl
 * - Padding: p-5
 * - Icon: text-3xl bg-zinc-800 p-2 rounded-xl
 * - Icon hover: group-hover:scale-110
 * - Label: text-sm font-bold text-white
 * - Sublabel: text-[11px] text-zinc-500 font-medium
 */

const SUGGESTIONS = [
  { 
    icon: '🛡️', 
    label: 'FinTech App', 
    prompt: 'I want to build a highly secure FinTech app...' 
  },
  { 
    icon: '☁️', 
    label: 'Cloud SaaS', 
    prompt: 'Help me plan a cloud-native SaaS tool...' 
  },
  { 
    icon: '🔌', 
    label: 'API-First', 
    prompt: 'I am building an API-first platform...' 
  },
  { 
    icon: '🚀', 
    label: 'Real-time App', 
    prompt: 'Plan a real-time collaboration tool...' 
  },
];
```

### 7.2 Empty PRD State

```tsx
/**
 * STRUCTURE:
 * ┌─────────────────────────────────────────┐
 * │                                          │
 * │          ┌──────────────────┐            │
 * │          │   [Doc Icon]     │            │
 * │          └──────────────────┘            │
 * │                                          │
 * │           Blueprint Empty                │
 * │                                          │
 * │    Share your vision with Architect     │
 * │    Pro to generate your technical       │
 * │    documentation.                        │
 * │                                          │
 * └─────────────────────────────────────────┘
 * 
 * ICON CONTAINER:
 * - Size: w-20 h-20
 * - Background: bg-zinc-900
 * - Border: border border-zinc-800
 * - Border radius: rounded-3xl
 * - Shadow: shadow-2xl
 * - Icon: w-10 h-10 text-zinc-700
 * 
 * TITLE:
 * - Font: text-lg font-medium text-zinc-400
 * 
 * SUBTITLE:
 * - Font: text-sm text-zinc-500
 * - Max width: max-w-xs
 * - Text align: center
 */
```

### 7.3 Loading States

```tsx
// Message streaming indicator
const StreamingLoader = () => (
  <div className="flex gap-5 items-center">
    <div className="w-10 h-10 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 animate-pulse" />
    <div className="flex gap-2">
      <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce" />
      <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce [animation-delay:0.2s]" />
      <div className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce [animation-delay:0.4s]" />
    </div>
  </div>
);

// Transcription loading indicator
const TranscribingLoader = () => (
  <div className="flex items-center gap-3 px-6 py-2.5 bg-indigo-600/10 border border-indigo-500/20 rounded-full w-fit mx-auto shadow-lg shadow-indigo-600/5">
    <div className="flex gap-1">
      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:1s]" />
      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:1s] [animation-delay:0.2s]" />
      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-duration:1s] [animation-delay:0.4s]" />
    </div>
    <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-widest">
      Processing Transcription...
    </span>
  </div>
);

// Button loading state
const ButtonSpinner = () => (
  <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

// Mermaid diagram loading
const DiagramLoader = () => (
  <div className="h-24 flex items-center justify-center text-zinc-700 text-xs animate-pulse bg-zinc-900/30 rounded-xl">
    Generating diagram...
  </div>
);
```

---

## 8. Icon System

### 8.1 Icon Components (Inline SVG)

```tsx
// ============================================================
// FILE: components/ui/Icons.tsx
// Use inline SVGs for performance and styling flexibility
// ============================================================

interface IconProps {
  className?: string;
}

export const MenuIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
  </svg>
);

export const PlusIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
  </svg>
);

export const MicrophoneIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
  </svg>
);

export const ArrowUpIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 10l7-7m0 0l7 7m-7-7v18" />
  </svg>
);

export const LightningIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

export const DocumentIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

export const ArchitectureIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
  </svg>
);

export const ChevronLeftIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

export const ChevronRightIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
  </svg>
);

export const ChevronDownIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
  </svg>
);

export const XIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export const CheckIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
  </svg>
);

export const SettingsIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

export const TrashIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

export const PencilIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
  </svg>
);

export const CopyIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
  </svg>
);

export const DownloadIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);
```

---

## 9. Accessibility Requirements

### 9.1 Keyboard Navigation

```tsx
// All interactive elements must be keyboard accessible

// Focus visible styling (add to all interactive elements)
const focusClasses = "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d0d]";

// Trap focus in modals
import { FocusTrap } from '@headlessui/react'; // or custom implementation

// Skip to main content link
<a 
  href="#main-content" 
  className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-indigo-600 text-white px-4 py-2 rounded-lg z-50"
>
  Skip to main content
</a>

// Roving tabindex for list navigation
const [focusedIndex, setFocusedIndex] = useState(0);

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'ArrowDown') {
    setFocusedIndex(i => Math.min(i + 1, items.length - 1));
  }
  if (e.key === 'ArrowUp') {
    setFocusedIndex(i => Math.max(i - 1, 0));
  }
  if (e.key === 'Enter' || e.key === ' ') {
    selectItem(focusedIndex);
  }
};
```

### 9.2 ARIA Attributes

```tsx
// Chat region
<main 
  id="main-content"
  role="main" 
  aria-label="Chat conversation"
>

// Message list
<div 
  role="log" 
  aria-live="polite" 
  aria-label="Message history"
>

// Loading states
<div 
  role="status" 
  aria-live="polite"
  aria-label="Loading response"
>

// Recording state
<button
  aria-pressed={isRecording}
  aria-label={isRecording ? "Stop recording" : "Start recording"}
>

// Progress bar
<div
  role="progressbar"
  aria-valuenow={questionCount}
  aria-valuemin={0}
  aria-valuemax={10}
  aria-label={`Discovery progress: question ${questionCount} of 10`}
>

// Modal
<div
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
>
  <h2 id="modal-title">Settings</h2>
</div>

// Expandable panel
<button
  aria-expanded={isPrdOpen}
  aria-controls="prd-panel"
>
<div id="prd-panel" hidden={!isPrdOpen}>
```

### 9.3 Color Contrast

```
All text must meet WCAG AA contrast requirements:

✓ --text-primary (#ececec) on --bg-primary (#0d0d0d) = 17.4:1
✓ --text-secondary (#a1a1aa) on --bg-primary (#0d0d0d) = 8.5:1  
✓ --text-tertiary (#71717a) on --bg-primary (#0d0d0d) = 5.0:1 (AA for large text)
✓ --accent-primary (#6366f1) on --bg-tertiary (#212121) = 5.2:1
✓ White on --accent-primary (#6366f1) = 4.6:1 (AA for large text, use font-bold)
```

### 9.4 Reduced Motion

```css
/* Respect user preference for reduced motion */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 10. File Structure

```
components/
├── chat/
│   ├── ChatHeader.tsx          # Phase indicator, toggles
│   ├── ChatPanel.tsx           # Chat container
│   ├── MessageList.tsx         # Message container with scroll
│   ├── MessageItem.tsx         # Single message wrapper
│   ├── UserMessage.tsx         # User bubble styling
│   ├── AgentMessage.tsx        # Agent bubble + markdown
│   ├── EmptyState.tsx          # Welcome screen + suggestions
│   ├── QuickReplies.tsx        # Context-aware quick buttons
│   ├── InputArea.tsx           # Text + audio + file input
│   └── StreamingLoader.tsx     # Typing indicator
│
├── prd/
│   ├── PRDPanel.tsx            # PRD container
│   ├── PRDHeader.tsx           # Tabs, version, export
│   ├── PRDContent.tsx          # Markdown/code view
│   ├── MermaidChart.tsx        # Mermaid renderer
│   ├── VersionSelector.tsx     # Version navigation
│   ├── ExportMenu.tsx          # Download dropdown
│   └── EmptyPRDState.tsx       # Empty placeholder
│
├── sidebar/
│   ├── ProjectSidebar.tsx      # Sidebar container
│   ├── SidebarHeader.tsx       # Logo + new button
│   ├── ProjectList.tsx         # Scrollable project list
│   ├── ProjectItem.tsx         # Single project row
│   └── SidebarFooter.tsx       # Settings button
│
├── modals/
│   ├── SettingsModal.tsx       # API key settings
│   ├── ConfirmModal.tsx        # Generic confirmation
│   └── ModalBackdrop.tsx       # Shared backdrop
│
├── ui/
│   ├── Button.tsx              # Reusable button variants
│   ├── Input.tsx               # Form input
│   ├── Textarea.tsx            # Auto-resize textarea
│   ├── Toast.tsx               # Notification toast
│   ├── Spinner.tsx             # Loading spinner
│   ├── Badge.tsx               # Status badges
│   ├── Dropdown.tsx            # Dropdown menu
│   └── Icons.tsx               # All SVG icons
│
└── layout/
    ├── AppLayout.tsx           # Root layout wrapper
    └── MainContent.tsx         # Chat + PRD container

styles/
├── globals.css                 # CSS variables, base styles
├── markdown.css                # PRD markdown styling
└── scrollbar.css               # Custom scrollbar styling

hooks/
├── useAutoResize.ts            # Textarea auto-resize
├── useMediaQuery.ts            # Responsive breakpoints
└── useClickOutside.ts          # Click outside detection
```

---

## Quick Reference: Tailwind Classes

### Common Patterns

```tsx
// Card
"bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl p-5 transition-all"

// Button Primary
"bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-semibold shadow-lg shadow-indigo-600/20 transition-all"

// Button Outline
"bg-transparent border border-white/10 hover:border-white/20 text-zinc-300 hover:text-white px-4 py-2 rounded-xl font-semibold transition-all"

// Input
"bg-zinc-900 border border-zinc-700 focus:border-indigo-500 rounded-lg px-4 py-2 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"

// Icon button
"p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"

// Badge
"inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-600/20 text-indigo-400"

// Truncate text
"truncate" // Single line
"line-clamp-2" // Two lines

// Scrollable area
"overflow-y-auto scrollbar-hide" // or custom-scrollbar

// Glass effect
"bg-zinc-800/80 backdrop-blur-xl border border-white/10"
```

---

**Document Version:** 1.0  
**Last Updated:** 2026-01-13  
**Target Agent:** Gemini 3 Pro  
**Scope:** UI/UX, React Components, Styling, Animations

