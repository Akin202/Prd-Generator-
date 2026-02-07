// ============================================================
// Conversation Manager — Phase tracking and question counting
// Extracted from GeminiService business logic
// ============================================================

import type { ConversationPhase, PRDMetadata } from '../types';
import { DISCOVERY_CONFIG, PRD_TAGS } from '../utils/constants/api';

export class ConversationManager {
  private phase: ConversationPhase = 'discovery';
  private metadata: PRDMetadata = { completedSections: [], questionCount: 0 };

  // ---- Getters / Setters ----

  getPhase(): ConversationPhase {
    return this.phase;
  }

  setPhase(phase: ConversationPhase): void {
    this.phase = phase;
  }

  getMetadata(): PRDMetadata {
    return { ...this.metadata };
  }

  setMetadata(metadata: Partial<PRDMetadata>): void {
    this.metadata = { ...this.metadata, ...metadata };
  }

  getQuestionCount(): number {
    return this.metadata.questionCount;
  }

  // ---- Phase Logic ----

  /**
   * Analyze an agent response and update phase/metadata accordingly.
   * Returns the updated phase and question count.
   */
  processAgentResponse(fullText: string): {
    phase: ConversationPhase;
    questionCount: number;
    metadata: PRDMetadata;
  } {
    // Count questions asked during discovery
    if (this.phase === 'discovery') {
      const questionMarks = (fullText.match(/\?/g) || []).length;
      if (questionMarks > 0) {
        this.metadata.questionCount += 1;
      }
    }

    // Check for phase transition
    const lowerFullText = fullText.toLowerCase();
    if (
      this.metadata.questionCount >= DISCOVERY_CONFIG.PHASE_TRANSITION_THRESHOLD ||
      lowerFullText.includes(PRD_TAGS.start.toLowerCase())
    ) {
      this.phase = 'drafting';
    }

    return {
      phase: this.phase,
      questionCount: this.metadata.questionCount,
      metadata: this.getMetadata(),
    };
  }

  // ---- Reset ----

  reset(): void {
    this.phase = 'discovery';
    this.metadata = { completedSections: [], questionCount: 0 };
  }
}
