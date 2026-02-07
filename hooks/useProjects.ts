import { useState, useCallback } from 'react';
import { ProjectMetadata, ProjectData, Message, Role, PRDVersion } from '../types';
import { GeminiService, ConversationPhase } from '../services/geminiService';
import { STORAGE_KEYS, INITIAL_MESSAGE } from '../utils/constants';

const generateId = () => Math.random().toString(36).substr(2, 9);

const getInitialMessage = (): Message => ({
  role: Role.AGENT,
  content: INITIAL_MESSAGE,
});

export interface UseProjectsReturn {
  projects: ProjectMetadata[];
  activeProjectId: string | null;
  messages: Message[];
  prdContent: string;
  prdHistory: PRDVersion[];
  currentVersionIndex: number;
  currentPhase: ConversationPhase;
  questionCount: number;
  loadProject: (id: string, geminiService: GeminiService | null) => void;
  createNewProject: (geminiService: GeminiService | null) => void;
  saveCurrentProject: (
    geminiService: GeminiService | null,
    newMessages?: Message[],
    newPrdContent?: string,
    newPrdHistory?: PRDVersion[]
  ) => void;
  deleteProject: (id: string) => void;
  renameProject: (id: string, name: string) => void;
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  setPrdContent: React.Dispatch<React.SetStateAction<string>>;
  setPrdHistory: React.Dispatch<React.SetStateAction<PRDVersion[]>>;
  setCurrentVersionIndex: React.Dispatch<React.SetStateAction<number>>;
  setCurrentPhase: React.Dispatch<React.SetStateAction<ConversationPhase>>;
  setQuestionCount: React.Dispatch<React.SetStateAction<number>>;
  setIsPrdOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isPrdOpen: boolean;
}

export function useProjects(): UseProjectsReturn {
  const [projects, setProjects] = useState<ProjectMetadata[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [prdContent, setPrdContent] = useState<string>('');
  const [prdHistory, setPrdHistory] = useState<PRDVersion[]>([]);
  const [currentVersionIndex, setCurrentVersionIndex] = useState<number>(-1);
  const [currentPhase, setCurrentPhase] = useState<ConversationPhase>('discovery');
  const [questionCount, setQuestionCount] = useState<number>(0);
  const [isPrdOpen, setIsPrdOpen] = useState(false);

  const loadProject = useCallback((id: string, geminiService: GeminiService | null) => {
    try {
      const dataJson = localStorage.getItem(`${STORAGE_KEYS.PROJECT_PREFIX}${id}`);
      if (dataJson) {
        const data: ProjectData = JSON.parse(dataJson);
        setActiveProjectId(id);
        setMessages(data.messages || []);
        setPrdContent(data.prdContent || '');
        setPrdHistory(data.prdHistory || []);
        setCurrentVersionIndex(data.prdHistory?.length ? data.prdHistory.length - 1 : -1);
        
        const phase = (data.phase as ConversationPhase) || 'discovery';
        const qCount = data.metadata?.questionCount || 0;
        setCurrentPhase(phase);
        setQuestionCount(qCount);
        
        if (geminiService) {
          geminiService.setHistory(data.history || []);
          geminiService.setPhase(phase);
          geminiService.updatePRDMetadata(data.metadata || { completedSections: [], questionCount: qCount });
        }
        
        if (data.prdContent) setIsPrdOpen(true);
      }
    } catch (e) {
      console.error('Load project error:', e);
    }
  }, []);

  const createNewProject = useCallback((geminiService: GeminiService | null) => {
    const newId = generateId();
    const newProject: ProjectMetadata = {
      id: newId,
      name: 'New Technical Audit',
      lastModified: new Date().toISOString(),
      preview: 'Start chatting to build blueprint...'
    };
    
    const initialData: ProjectData = {
      messages: [getInitialMessage()],
      prdContent: '',
      prdHistory: [],
      history: [],
      phase: 'discovery',
      metadata: { completedSections: [], questionCount: 0 }
    };
    
    localStorage.setItem(`${STORAGE_KEYS.PROJECT_PREFIX}${newId}`, JSON.stringify(initialData));
    
    setProjects(prevProjects => {
      const updatedProjects = [newProject, ...prevProjects];
      localStorage.setItem(STORAGE_KEYS.PROJECTS_LIST, JSON.stringify(updatedProjects));
      return updatedProjects;
    });
    
    // Reset gemini service for new project
    if (geminiService) {
      geminiService.resetHistory();
    }
    
    loadProject(newId, geminiService);
  }, [loadProject]);

  const saveCurrentProject = useCallback((
    geminiService: GeminiService | null,
    newMessages?: Message[],
    newPrdContent?: string,
    newPrdHistory?: PRDVersion[]
  ) => {
    if (!activeProjectId || !geminiService) return;
    
    const msgs = newMessages || messages;
    const content = newPrdContent !== undefined ? newPrdContent : prdContent;
    const history = newPrdHistory || prdHistory;
    const phase = geminiService.getPhase();
    const metadata = geminiService.getPRDMetadata();
    
    setCurrentPhase(phase);
    setQuestionCount(metadata.questionCount);

    // Auto-name project based on first user message
    let projectName = projects.find(p => p.id === activeProjectId)?.name || 'New Technical Audit';
    if ((projectName === 'New Technical Audit' || projectName === 'New Project') && msgs.length > 2) {
      const userMsg = msgs.find(m => m.role === Role.USER)?.content;
      if (userMsg) {
        projectName = userMsg.slice(0, 30) + (userMsg.length > 30 ? '...' : '');
      }
    }
    
    const projectData: ProjectData = {
      messages: msgs,
      prdContent: content,
      prdHistory: history,
      history: geminiService.getHistory() as any,
      phase: phase,
      metadata: metadata
    };
    
    localStorage.setItem(`${STORAGE_KEYS.PROJECT_PREFIX}${activeProjectId}`, JSON.stringify(projectData));
    
    const updatedProjects = projects.map(p =>
      p.id === activeProjectId
        ? { ...p, name: projectName, lastModified: new Date().toISOString() }
        : p
    );
    setProjects(updatedProjects);
    localStorage.setItem(STORAGE_KEYS.PROJECTS_LIST, JSON.stringify(updatedProjects));
  }, [activeProjectId, messages, prdContent, prdHistory, projects]);

  const deleteProject = useCallback((id: string) => {
    const updated = projects.filter(p => p.id !== id);
    setProjects(updated);
    localStorage.setItem(STORAGE_KEYS.PROJECTS_LIST, JSON.stringify(updated));
    localStorage.removeItem(`${STORAGE_KEYS.PROJECT_PREFIX}${id}`);
  }, [projects]);

  const renameProject = useCallback((id: string, name: string) => {
    const updated = projects.map(p => (p.id === id ? { ...p, name } : p));
    setProjects(updated);
    localStorage.setItem(STORAGE_KEYS.PROJECTS_LIST, JSON.stringify(updated));
  }, [projects]);

  return {
    projects,
    activeProjectId,
    messages,
    prdContent,
    prdHistory,
    currentVersionIndex,
    currentPhase,
    questionCount,
    loadProject,
    createNewProject,
    saveCurrentProject,
    deleteProject,
    renameProject,
    setMessages,
    setPrdContent,
    setPrdHistory,
    setCurrentVersionIndex,
    setCurrentPhase,
    setQuestionCount,
    setIsPrdOpen,
    isPrdOpen
  };
}

// Helper to initialize projects from localStorage
export function initializeProjects(): ProjectMetadata[] {
  try {
    const projectsJson = localStorage.getItem(STORAGE_KEYS.PROJECTS_LIST);
    return projectsJson ? JSON.parse(projectsJson) : [];
  } catch (e) {
    console.error('Failed to initialize projects:', e);
    return [];
  }
}
