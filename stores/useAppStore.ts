// ============================================================
// Zustand Store — Centralized Application State
// Replaces useProjects hook + scattered useState in App.tsx
// Supports both localStorage (sync) and Firestore (async) backends
// ============================================================

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type {
  Message,
  PRDVersion,
  ProjectMetadata,
  ProjectData,
  ConversationPhase,
  GeminiContent,
  PRDMetadata,
  TechStack,
  ProjectVision,
  AuthUser,
} from '../types';
import { Role } from '../types';
import { storageService } from '../services/storageService';
import { INITIAL_MESSAGE } from '../utils/constants/ui';

// ---- Helpers ----
const generateId = () => Math.random().toString(36).substr(2, 9);

const getInitialMessage = (): Message => ({
  role: Role.AGENT,
  content: INITIAL_MESSAGE,
});

// ---- Store Interface ----
export interface AppState {
  // Auth
  currentUser: AuthUser | null;

  // Project list
  projects: ProjectMetadata[];
  activeProjectId: string | null;

  // Active project data
  messages: Message[];
  prdContent: string;
  prdHistory: PRDVersion[];
  currentVersionIndex: number;
  currentPhase: ConversationPhase;
  questionCount: number;

  // Gemini conversation history (for API continuity)
  geminiHistory: GeminiContent[];

  // PRD metadata
  prdMetadata: PRDMetadata;

  // UI state
  isLoading: boolean;
  isSidebarOpen: boolean;
  isPrdOpen: boolean;

  // Error state
  error: string | null;

  // New: Tech stack & vision
  techStack: TechStack | null;
  projectVision: ProjectVision | null;

  // Multi-model provider state
  apiKeys: Record<string, string>;
  selectedProviderId: string;
  selectedModelId: string;

  // Firestore real-time listener cleanup
  _unsubscribeProjects: (() => void) | null;

  // ---- Actions ----

  // Auth
  setCurrentUser: (user: AuthUser | null) => void;

  // Initialization
  initialize: () => void;

  // Project CRUD
  loadProject: (id: string) => void;
  createNewProject: () => void;
  deleteProject: (id: string) => void;
  renameProject: (id: string, name: string) => void;
  saveCurrentProject: (overrides?: {
    messages?: Message[];
    prdContent?: string;
    prdHistory?: PRDVersion[];
  }) => void;

  // Chat / Message
  setMessages: (messages: Message[] | ((prev: Message[]) => Message[])) => void;
  appendStreamChunk: (chunk: string) => void;
  addUserMessage: (content: string) => void;
  addAgentPlaceholder: () => void;

  // PRD
  setPrdContent: (content: string) => void;
  setPrdHistory: (history: PRDVersion[] | ((prev: PRDVersion[]) => PRDVersion[])) => void;
  setCurrentVersionIndex: (index: number) => void;
  handleVersionChange: (index: number) => void;

  // Phase & metadata
  setCurrentPhase: (phase: ConversationPhase) => void;
  setQuestionCount: (count: number) => void;
  setPrdMetadata: (metadata: Partial<PRDMetadata>) => void;

  // Gemini history
  setGeminiHistory: (history: GeminiContent[]) => void;
  appendGeminiHistory: (content: GeminiContent) => void;

  // UI
  setIsLoading: (loading: boolean) => void;
  toggleSidebar: () => void;
  setIsSidebarOpen: (open: boolean) => void;
  togglePrd: () => void;
  setIsPrdOpen: (open: boolean) => void;

  // Error
  setError: (error: string | null) => void;

  // Tech stack & vision
  setTechStack: (stack: TechStack | null) => void;
  setProjectVision: (vision: ProjectVision | null) => void;

  // Multi-model provider
  setApiKey: (provider: string, key: string) => void;
  setApiKeys: (keys: Record<string, string>) => void;
  setSelectedProvider: (providerId: string, modelId: string) => void;

  // Reset
  resetActiveProject: () => void;
  reset: () => void;
}

// ---- Initial State (used for reset) ----
const initialState = {
  currentUser: null as AuthUser | null,
  projects: [] as ProjectMetadata[],
  activeProjectId: null as string | null,
  messages: [] as Message[],
  prdContent: '',
  prdHistory: [] as PRDVersion[],
  currentVersionIndex: -1,
  currentPhase: 'discovery' as ConversationPhase,
  questionCount: 0,
  geminiHistory: [] as GeminiContent[],
  prdMetadata: { completedSections: [], questionCount: 0 } as PRDMetadata,
  isLoading: false,
  isSidebarOpen: true,
  isPrdOpen: false,
  error: null as string | null,
  techStack: null as TechStack | null,
  projectVision: null as ProjectVision | null,
  apiKeys: {} as Record<string, string>,
  selectedProviderId: 'gemini',
  selectedModelId: 'gemini-3-pro-preview',
  _unsubscribeProjects: null as (() => void) | null,
};

export const useAppStore = create<AppState>()(
  devtools(
    (set, get) => ({
  // ---- Initial State ----
  ...initialState,

  // ---- Auth ----
  setCurrentUser: (user: AuthUser | null) => {
    // Update storage service with user context
    storageService.setUser(user?.uid || null);
    set({ currentUser: user });

    // Re-initialize with new user context (only if user changed)
    // This will load projects but won't auto-create
    if (user) {
      const prev = get()._unsubscribeProjects;
      if (prev) prev();

      const doInit = async () => {
        try {
          const projects = await storageService.getProjectsList();
          set({ projects });

          // Set up real-time listener for Firestore mode
          const unsubscribe = storageService.onProjectsChange((updatedProjects) => {
            set({ projects: updatedProjects });
          });
          set({ _unsubscribeProjects: unsubscribe });

          // Only load first project if it exists and no active project
          if (projects.length > 0 && !get().activeProjectId) {
            get().loadProject(projects[0].id);
          }
        } catch (e) {
          console.error('Failed to initialize with user:', e);
          set({ error: 'Failed to load projects. Please try again.' });
        }
      };

      doInit();
    }
  },

  // ---- Initialization ----
  initialize: () => {
    // Clean up existing listener
    const prev = get()._unsubscribeProjects;
    if (prev) prev();

    const doInit = async () => {
      try {
        const projects = await storageService.getProjectsList();
        set({ projects });

        // Responsive sidebar
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
          set({ isSidebarOpen: false });
        }

        // Set up real-time listener for Firestore mode
        const unsubscribe = storageService.onProjectsChange((updatedProjects) => {
          set({ projects: updatedProjects });
        });
        set({ _unsubscribeProjects: unsubscribe });

        // Only load first project if it exists - don't auto-create
        if (projects.length > 0 && !get().activeProjectId) {
          get().loadProject(projects[0].id);
        }
      } catch (e) {
        console.error('Failed to initialize:', e);
        set({ error: 'Failed to initialize projects. Please refresh the page.' });
      }
    };

    doInit();
  },

  // ---- Project CRUD ----
  loadProject: (id: string) => {
    const doLoad = async () => {
      try {
        const data = await storageService.getProjectData(id);
        if (data) {
          const phase = (data.phase as ConversationPhase) || 'discovery';
          const qCount = data.metadata?.questionCount || 0;

          set({
            activeProjectId: id,
            messages: data.messages || [],
            prdContent: data.prdContent || '',
            prdHistory: data.prdHistory || [],
            currentVersionIndex: data.prdHistory?.length ? data.prdHistory.length - 1 : -1,
            currentPhase: phase,
            questionCount: qCount,
            geminiHistory: data.history || [],
            prdMetadata: data.metadata
              ? { ...data.metadata, questionCount: qCount }
              : { completedSections: [], questionCount: qCount },
            isPrdOpen: !!data.prdContent,
          });
        }
      } catch (e) {
        console.error('Load project error:', e);
        set({ error: 'Failed to load project. Please try again.' });
      }
    };

    doLoad();
  },

  createNewProject: () => {
    const newId = generateId();
    const newProject: ProjectMetadata = {
      id: newId,
      name: 'New Technical Audit',
      lastModified: new Date().toISOString(),
      preview: 'Start chatting to build blueprint...',
    };

    const initialData: ProjectData = {
      messages: [getInitialMessage()],
      prdContent: '',
      prdHistory: [],
      history: [],
      phase: 'discovery',
      metadata: { completedSections: [], questionCount: 0 },
    };

    // Persist (async, fire-and-forget for UI responsiveness)
    storageService.createProject(newId, 'New Technical Audit', initialData);

    set(state => {
      const updatedProjects = [newProject, ...state.projects];
      return {
        projects: updatedProjects,
        activeProjectId: newId,
        messages: [getInitialMessage()],
        prdContent: '',
        prdHistory: [],
        currentVersionIndex: -1,
        currentPhase: 'discovery' as ConversationPhase,
        questionCount: 0,
        geminiHistory: [],
        prdMetadata: { completedSections: [], questionCount: 0 },
        isPrdOpen: false,
        techStack: null,
        projectVision: null,
      };
    });
  },

  deleteProject: (id: string) => {
    const state = get();
    const updated = state.projects.filter(p => p.id !== id);

    // Persist (async, fire-and-forget)
    storageService.deleteProjectData(id);
    if (!storageService.isFirestoreMode) {
      storageService.saveProjectsList(updated);
    }

    set({ projects: updated });

    // If deleting the active project, switch or create
    if (state.activeProjectId === id) {
      if (updated.length > 0) {
        get().loadProject(updated[0].id);
      } else {
        get().createNewProject();
      }
    }
  },

  renameProject: (id: string, name: string) => {
    // Persist (async, fire-and-forget)
    storageService.renameProject(id, name);

    set(state => {
      const updated = state.projects.map(p => (p.id === id ? { ...p, name } : p));
      return { projects: updated };
    });
  },

  saveCurrentProject: (overrides) => {
    const state = get();
    if (!state.activeProjectId) return;

    const msgs = overrides?.messages || state.messages;
    const content = overrides?.prdContent !== undefined ? overrides.prdContent : state.prdContent;
    const history = overrides?.prdHistory || state.prdHistory;

    // Auto-name project based on first user message
    let projectName =
      state.projects.find(p => p.id === state.activeProjectId)?.name || 'New Technical Audit';
    if (
      (projectName === 'New Technical Audit' || projectName === 'New Project') &&
      msgs.length > 2
    ) {
      const userMsg = msgs.find(m => m.role === Role.USER)?.content;
      if (userMsg) {
        projectName = userMsg.slice(0, 30) + (userMsg.length > 30 ? '...' : '');
      }
    }

    const projectData: ProjectData = {
      messages: msgs,
      prdContent: content,
      prdHistory: history,
      history: state.geminiHistory,
      phase: state.currentPhase,
      metadata: {
        ...state.prdMetadata,
        questionCount: state.questionCount,
      },
    };

    // Persist (async, fire-and-forget)
    storageService.saveProjectData(state.activeProjectId, projectData, {
      id: state.activeProjectId,
      name: projectName,
      lastModified: new Date().toISOString(),
      preview: msgs[msgs.length - 1]?.content?.slice(0, 60) || '',
    });

    set(state => {
      const updatedProjects = state.projects.map(p =>
        p.id === state.activeProjectId
          ? { ...p, name: projectName, lastModified: new Date().toISOString() }
          : p
      );
      return { projects: updatedProjects };
    });
  },

  // ---- Chat / Message ----
  setMessages: (messagesOrFn) => {
    set(state => ({
      messages:
        typeof messagesOrFn === 'function' ? messagesOrFn(state.messages) : messagesOrFn,
    }));
  },

  appendStreamChunk: (chunk: string) => {
    set(state => {
      const updated = [...state.messages];
      if (updated.length > 0) {
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content: updated[updated.length - 1].content + chunk,
        };
      }
      return { messages: updated };
    });
  },

  addUserMessage: (content: string) => {
    set(state => ({
      messages: [...state.messages, { role: Role.USER, content }],
    }));
  },

  addAgentPlaceholder: () => {
    set(state => ({
      messages: [...state.messages, { role: Role.AGENT, content: '' }],
    }));
  },

  // ---- PRD ----
  setPrdContent: (content: string) => set({ prdContent: content }),

  setPrdHistory: (historyOrFn) => {
    set(state => ({
      prdHistory:
        typeof historyOrFn === 'function' ? historyOrFn(state.prdHistory) : historyOrFn,
    }));
  },

  setCurrentVersionIndex: (index: number) => set({ currentVersionIndex: index }),

  handleVersionChange: (index: number) => {
    const history = get().prdHistory;
    if (history[index]) {
      set({
        currentVersionIndex: index,
        prdContent: history[index].content,
      });
    }
  },

  // ---- Phase & metadata ----
  setCurrentPhase: (phase: ConversationPhase) => set({ currentPhase: phase }),
  setQuestionCount: (count: number) => set({ questionCount: count }),
  setPrdMetadata: (metadata) =>
    set(state => ({
      prdMetadata: { ...state.prdMetadata, ...metadata },
    })),

  // ---- Gemini history ----
  setGeminiHistory: (history) => set({ geminiHistory: history }),
  appendGeminiHistory: (content) =>
    set(state => ({
      geminiHistory: [...state.geminiHistory, content],
    })),

  // ---- UI ----
  setIsLoading: (loading) => set({ isLoading: loading, error: null }),
  toggleSidebar: () => set(state => ({ isSidebarOpen: !state.isSidebarOpen })),
  setIsSidebarOpen: (open) => set({ isSidebarOpen: open }),
  togglePrd: () => set(state => ({ isPrdOpen: !state.isPrdOpen })),
  setIsPrdOpen: (open) => set({ isPrdOpen: open }),

  // ---- Tech stack & vision ----
  setTechStack: (stack) => set({ techStack: stack }),
  setProjectVision: (vision) => set({ projectVision: vision }),

  // ---- Multi-model provider ----
  setApiKey: (provider, key) =>
    set(state => ({
      apiKeys: { ...state.apiKeys, [provider]: key },
    })),
  setApiKeys: (keys) => set({ apiKeys: keys }),
  setSelectedProvider: (providerId, modelId) =>
    set({ selectedProviderId: providerId, selectedModelId: modelId }),

  // ---- Error ----
  setError: (error) => set({ error }),

  // ---- Reset ----
  resetActiveProject: () => {
    set({
      messages: [getInitialMessage()],
      prdContent: '',
      prdHistory: [],
      currentVersionIndex: -1,
      currentPhase: 'discovery',
      questionCount: 0,
      geminiHistory: [],
      prdMetadata: { completedSections: [], questionCount: 0 },
      isPrdOpen: false,
      techStack: null,
      projectVision: null,
      error: null,
    });
  },

  reset: () => set(initialState),
    }),
    { name: 'app-store' }
  )
);
