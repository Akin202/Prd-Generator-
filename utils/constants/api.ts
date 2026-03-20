// ============================================================
// API Configuration Constants
// ============================================================

export const API_CONFIG = {
  mainModel: 'gemini-3-pro-preview',
  audioModel: 'gemini-3-flash-preview',
  temperature: 0.7,
} as const;

// Phase Configuration
export const DISCOVERY_CONFIG = {
  MIN_QUESTIONS: 6,
  MAX_QUESTIONS: 10,
  PHASE_TRANSITION_THRESHOLD: 10,
} as const;

// Free Tier Configuration
export const FREE_TIER_CONFIG = {
  MAX_GENERATIONS: 3,
  MAX_MESSAGES: 50,
} as const;

// PRD Tags
export const PRD_TAGS = {
  start: '[START_PRD]',
  end: '[END_PRD]',
} as const;

// Supported File Types
export const FILE_TYPES = {
  inline: [
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/heic',
    'image/heif',
    'application/pdf',
  ],
  text: ['.md', '.json', '.ts', '.js', '.tsx', '.jsx', '.txt', '.yaml', '.yml'],
} as const;

// ============================================================
// Multi-Model Provider Configuration
// ============================================================

export interface ModelOption {
  id: string;
  name: string;
  contextWindow: number;
  supportsStreaming: boolean;
  supportsVision: boolean;
}

export interface ProviderInfoEntry {
  name: string;
  /** Provider identifier for icon rendering — use ProviderIcon component */
  iconId: string;
  placeholder: string;
  /** Brand color for accent */
  color: string;
}

/**
 * Human-friendly provider metadata (name, icon, placeholder for API key input)
 */
export const PROVIDER_INFO: Record<string, ProviderInfoEntry> = {
  gemini: {
    name: 'Google Gemini',
    iconId: 'gemini',
    placeholder: 'AIza...',
    color: '#4285F4',
  },
  claude: {
    name: 'Anthropic Claude',
    iconId: 'claude',
    placeholder: 'sk-ant-...',
    color: '#D97757',
  },
  openai: {
    name: 'OpenAI',
    iconId: 'openai',
    placeholder: 'sk-...',
    color: '#10A37F',
  },
  grok: {
    name: 'xAI Grok',
    iconId: 'grok',
    placeholder: 'xai-...',
    color: '#FFFFFF',
  },
};

/**
 * Model catalog per provider — used by ModelSelector and SettingsPage
 */
export const MODEL_CATALOG: Record<string, ModelOption[]> = {
  gemini: [
    {
      id: 'gemini-3-pro-preview',
      name: 'Gemini 3 Pro',
      contextWindow: 1000000,
      supportsStreaming: true,
      supportsVision: true,
    },
    {
      id: 'gemini-3-flash-preview',
      name: 'Gemini 3 Flash',
      contextWindow: 1000000,
      supportsStreaming: true,
      supportsVision: true,
    },
  ],
  claude: [
    {
      id: 'claude-sonnet-4-20250514',
      name: 'Claude Sonnet 4',
      contextWindow: 200000,
      supportsStreaming: true,
      supportsVision: true,
    },
    {
      id: 'claude-haiku-35-20241022',
      name: 'Claude Haiku 3.5',
      contextWindow: 200000,
      supportsStreaming: true,
      supportsVision: false,
    },
    {
      id: 'claude-opus-4-20250514',
      name: 'Claude Opus 4',
      contextWindow: 200000,
      supportsStreaming: true,
      supportsVision: true,
    },
  ],
  openai: [
    {
      id: 'gpt-4o',
      name: 'GPT-4o',
      contextWindow: 128000,
      supportsStreaming: true,
      supportsVision: true,
    },
    {
      id: 'gpt-4o-mini',
      name: 'GPT-4o Mini',
      contextWindow: 128000,
      supportsStreaming: true,
      supportsVision: true,
    },
    {
      id: 'o1',
      name: 'o1',
      contextWindow: 200000,
      supportsStreaming: true,
      supportsVision: false,
    },
    {
      id: 'o3-mini',
      name: 'o3-mini',
      contextWindow: 200000,
      supportsStreaming: true,
      supportsVision: false,
    },
  ],
  grok: [
    {
      id: 'grok-3',
      name: 'Grok 3',
      contextWindow: 131072,
      supportsStreaming: true,
      supportsVision: true,
    },
    {
      id: 'grok-3-mini',
      name: 'Grok 3 Mini',
      contextWindow: 131072,
      supportsStreaming: true,
      supportsVision: false,
    },
  ],
};
