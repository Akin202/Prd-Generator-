// ============================================================
// Phase-Specific Context Injections
// Prepended to user messages to steer AI behavior per phase
// ============================================================

import type { ConversationPhase } from '../../types';

export function getPhaseContext(phase: ConversationPhase, questionCount: number): string {
  switch (phase) {
    case 'discovery':
      return `[SYSTEM UPDATE: PHASE=DISCOVERY. DISCOVERY_PROGRESS=${questionCount}/10. REMEMBER: Ask ONLY ONE high-leverage question.]`;

    case 'prioritization':
      return `[SYSTEM UPDATE: PHASE=PRIORITIZATION. Help the user prioritize features and requirements before synthesis. Focus on MoSCoW prioritization.]`;

    case 'drafting':
      return `[SYSTEM UPDATE: PHASE=SYNTHESIS. Discovery is complete. Generate the full PRD using [START_PRD] and [END_PRD] tags. Include ALL 10 required sections.]`;

    case 'refinement':
      return `[SYSTEM UPDATE: PHASE=REFINEMENT. A PRD has been generated. Help refine specific sections based on user feedback. If major changes are needed, regenerate using [START_PRD] and [END_PRD] tags.]`;

    default:
      return '';
  }
}
