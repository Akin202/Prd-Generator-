
export enum Role {
  USER = 'user',
  AGENT = 'agent'
}

export interface Message {
  role: Role;
  content: string;
  isPrdUpdate?: boolean;
}

export interface PRDVersion {
  content: string;
  timestamp: string;
}

export interface ProjectMetadata {
  id: string;
  name: string;
  lastModified: string;
  preview: string;
}

export interface ProjectData {
  messages: Message[];
  prdContent: string;
  prdHistory: PRDVersion[];
  history: any[]; // Gemini Content[]
  phase?: 'discovery' | 'prioritization' | 'drafting' | 'refinement';
  metadata?: {
    productName?: string;
    phase?: string;
    completedSections?: string[];
    questionCount?: number;
  };
}

export interface ProjectState {
  title: string;
  description: string;
  techStack: string[];
  prdContent: string;
  prdHistory?: PRDVersion[];
  status: 'ideation' | 'refining' | 'complete';
}

export interface PrdSection {
  title: string;
  content: string;
}
