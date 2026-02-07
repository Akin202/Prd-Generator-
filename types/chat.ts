// ============================================================
// Chat Domain Types
// ============================================================

export enum Role {
  USER = 'user',
  AGENT = 'agent',
}

export interface Message {
  role: Role;
  content: string;
  isPrdUpdate?: boolean;
  timestamp?: string;
}

export interface Attachment {
  inlineData: {
    data: string;
    mimeType: string;
  };
}
