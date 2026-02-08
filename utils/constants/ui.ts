// ============================================================
// UI Constants — Terminal Forge Design System
// ============================================================

// Theme Colors
export const COLORS = {
  primary: {
    DEFAULT: '#00ff88',
    dim: '#00cc6a',
    light: 'rgba(0, 255, 136, 0.15)',
    glow: 'rgba(0, 255, 136, 0.4)',
    shadow: 'rgba(0, 255, 136, 0.3)',
  },
  secondary: {
    DEFAULT: '#00d4ff',
    light: 'rgba(0, 212, 255, 0.15)',
  },
  background: {
    void: '#050505',
    primary: '#0a0a0f',
    surface: '#0f1117',
    card: '#141820',
    elevated: '#1a1f2e',
  },
  text: {
    primary: '#e4e4e7',
    secondary: '#8b8b9e',
    muted: '#4a4a5e',
    code: '#00ff88',
  },
  border: {
    DEFAULT: 'rgba(255, 255, 255, 0.08)',
    light: 'rgba(255, 255, 255, 0.04)',
    accent: 'rgba(0, 255, 136, 0.3)',
  },
  status: {
    success: '#00ff88',
    error: '#ff3366',
    warning: '#ff6b35',
  },
} as const;

// Animation Durations
export const ANIMATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

// UI Dimensions
export const UI = {
  sidebar: {
    width: 280,
  },
  prdPanel: {
    minWidth: 450,
    defaultWidth: 500,
    maxWidth: 700,
  },
  textarea: {
    maxHeight: 240,
    minHeight: 48,
  },
} as const;

// Chat Suggestions — icons are Lucide icon names resolved in WelcomeScreen
export const SUGGESTIONS = [
  {
    icon: 'shield',
    label: 'FinTech App',
    prompt: "I want to build a highly secure FinTech app. Let's start with the core value proposition.",
  },
  {
    icon: 'cloud',
    label: 'Cloud SaaS',
    prompt: 'Help me plan a cloud-native SaaS tool. I want a deep dive into architecture.',
  },
  {
    icon: 'plug',
    label: 'API-First',
    prompt: 'I am building an API-first platform for e-commerce developers.',
  },
  {
    icon: 'rocket',
    label: 'Real-time App',
    prompt: 'Plan a real-time collaboration tool using WebSockets.',
  },
] as const;

// Initial Agent Message
export const INITIAL_MESSAGE = `> Architect Pro initialized. Terminal Forge v3.2 online.

I specialize in generating production-grade technical PRDs that bridge the gap between product vision and engineering execution.

I will guide you through a strict 10-question discovery process — interrogating your API specifications, security model, infrastructure requirements, and edge case strategies.

Tell me about the system you want to build.`;

// NOTE: DISCOVERY_CONFIG, FILE_TYPES, PRD_TAGS, API_CONFIG are in ./api.ts
// NOTE: STORAGE_KEYS is in ./storage.ts
