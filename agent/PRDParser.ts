// ============================================================
// PRD Parser — Extracts PRD content from agent responses
// ============================================================

import { PRD_TAGS } from '../utils/constants/api';

const PRD_REPLACEMENT_MESSAGE =
  "I've synthesized our discovery session into this high-fidelity technical blueprint. You can review the API specs, infrastructure plan, and roadmap in the side panel.";

export interface ParseResult {
  /** Whether the response contained a PRD */
  hasPrd: boolean;
  /** Extracted PRD content (null if no PRD found) */
  prdContent: string | null;
  /** Display text with PRD tags replaced */
  displayText: string;
}

/**
 * Parse a full agent response and extract PRD content if present.
 */
export function parsePRDFromResponse(fullResponse: string): ParseResult {
  const prdRegex = new RegExp(
    `${escapeRegex(PRD_TAGS.start)}([\\s\\S]*?)${escapeRegex(PRD_TAGS.end)}`
  );
  const match = prdRegex.exec(fullResponse);

  if (match) {
    const prdContent = match[1].trim();
    const displayText = fullResponse
      .replace(/\[START_PRD\][\s\S]*?\[END_PRD\]/, PRD_REPLACEMENT_MESSAGE)
      .trim();

    return {
      hasPrd: true,
      prdContent,
      displayText,
    };
  }

  return {
    hasPrd: false,
    prdContent: null,
    displayText: fullResponse,
  };
}

function escapeRegex(str: string): string {
  return str.replace(/[[\]]/g, '\\$&');
}
