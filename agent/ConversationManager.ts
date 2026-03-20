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

  /** Check if enough questions have been asked to allow PRD generation */
  canDraft(): boolean {
    return this.metadata.questionCount >= DISCOVERY_CONFIG.MIN_QUESTIONS;
  }

  // ---- Phase Logic ----

  /**
   * Analyze an agent response and update phase/metadata accordingly.
   * Returns the updated phase, question count, and optionally sanitized text.
   */
  processAgentResponse(fullText: string): {
    phase: ConversationPhase;
    questionCount: number;
    metadata: PRDMetadata;
    sanitizedText: string;
  } {
    let sanitizedText = fullText;

    // Count questions asked during discovery
    if (this.phase === 'discovery') {
      // Only count substantive responses that end with a question
      // Filter out short greetings like "Great! Ready to begin?"
      const sentences = fullText.split(/[.!]\s+/);
      const lastSentence = sentences[sentences.length - 1]?.trim() || '';
      if (lastSentence.includes('?') && fullText.length > 50) {
        this.metadata.questionCount += 1;
      }
    }

    // Check for phase transition
    const lowerFullText = fullText.toLowerCase();
    const hasPrdTags = lowerFullText.includes(PRD_TAGS.start.toLowerCase());

    if (hasPrdTags && !this.canDraft()) {
      // LLM tried to draft before minimum questions — strip PRD tags and stay in discovery
      sanitizedText = fullText
        .replace(/\[START_PRD\]/gi, '')
        .replace(/\[END_PRD\]/gi, '')
        .trim();
      // Don't transition — stay in discovery
    } else if (
      this.metadata.questionCount >= DISCOVERY_CONFIG.PHASE_TRANSITION_THRESHOLD ||
      hasPrdTags
    ) {
      this.phase = 'drafting';
    }

    return {
      phase: this.phase,
      questionCount: this.metadata.questionCount,
      metadata: this.getMetadata(),
      sanitizedText,
    };
  }

  // ---- Reset ----

  reset(): void {
    this.phase = 'discovery';
    this.metadata = { completedSections: [], questionCount: 0 };
  }
}
