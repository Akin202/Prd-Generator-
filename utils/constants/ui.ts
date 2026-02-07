// ============================================================
// UI Constants
// ============================================================

// Theme Colors
export const COLORS = {
  primary: {
    DEFAULT: '#6366f1',
    hover: '#4f46e5',
    light: 'rgba(99, 102, 241, 0.1)',
    shadow: 'rgba(99, 102, 241, 0.3)',
  },
  background: {
    primary: '#0d0d0d',
    secondary: '#1e1e1e',
    tertiary: '#18181b',
  },
  text: {
    primary: '#ececec',
    secondary: '#a1a1aa',
    muted: '#71717a',
  },
  border: {
    DEFAULT: 'rgba(255, 255, 255, 0.1)',
    light: 'rgba(255, 255, 255, 0.05)',
  },
  status: {
    success: '#22c55e',
    error: '#ef4444',
    warning: '#f59e0b',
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

// Chat Suggestions
export const SUGGESTIONS = [
  {
    icon: '🛡️',
    label: 'FinTech App',
    prompt: "I want to build a highly secure FinTech app. Let's start with the core value proposition.",
  },
  {
    icon: '☁️',
    label: 'Cloud SaaS',
    prompt: 'Help me plan a cloud-native SaaS tool. I want a deep dive into architecture.',
  },
  {
    icon: '🔌',
    label: 'API-First',
    prompt: 'I am building an API-first platform for e-commerce developers.',
  },
  {
    icon: '🚀',
    label: 'Real-time App',
    prompt: 'Plan a real-time collaboration tool using WebSockets.',
  },
] as const;

// Initial Agent Message
export const INITIAL_MESSAGE = `Greetings. I'm Architect Pro. I specialize in generating high-fidelity technical PRDs that bridge the gap between product vision and engineering execution.

I will guide you through a strict 10-question discovery process—interrogating your API specifications, security model, infrastructure requirements, and edge case strategies. Tell me about the system you want to build.`;
