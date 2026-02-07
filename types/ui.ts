// ============================================================
// UI State Types
// ============================================================

export type ConversationPhase = 'discovery' | 'prioritization' | 'drafting' | 'refinement';

export interface SidebarState {
  isOpen: boolean;
  width: number;
}

export interface PrdPanelState {
  isOpen: boolean;
  activeTab: 'preview' | 'code';
}
