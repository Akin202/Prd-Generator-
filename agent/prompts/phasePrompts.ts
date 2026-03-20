// ============================================================
// Phase-Specific Context Injections
// Prepended to user messages to steer AI behavior per phase
// ============================================================

import type { ConversationPhase } from '../../types';
import { DISCOVERY_CONFIG } from '../../utils/constants/api';

export function getPhaseContext(phase: ConversationPhase, questionCount: number): string {
  switch (phase) {
    case 'discovery': {
      let questionCategory = 'BUSINESS & USERS (who, what problem, success metrics)';
      if (questionCount >= 4 && questionCount < 7) {
        questionCategory = 'PRODUCT SCOPE (features, user journey, integrations)';
      } else if (questionCount >= 7) {
        questionCategory = 'TECHNICAL DEPTH (architecture, security, deployment)';
      }

      const canDraft = questionCount >= DISCOVERY_CONFIG.MIN_QUESTIONS;
      const draftInstruction = canDraft
        ? 'If you have enough context, you may proceed to synthesis.'
        : `You need at least ${DISCOVERY_CONFIG.MIN_QUESTIONS - questionCount} more questions before synthesis. Do NOT generate a PRD yet.`;

      return `[SYSTEM UPDATE: PHASE=DISCOVERY. PROGRESS=${questionCount}/${DISCOVERY_CONFIG.MAX_QUESTIONS}. MINIMUM_REQUIRED=${DISCOVERY_CONFIG.MIN_QUESTIONS}. CURRENT_FOCUS=${questionCategory}. ${draftInstruction} Ask ONE question in the current focus category.]`;
    }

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
