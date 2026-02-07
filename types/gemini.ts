// ============================================================
// Gemini API Types (for localStorage serialization)
// ============================================================

export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export interface GeminiPart {
  text?: string;
  inlineData?: {
    data: string;
    mimeType: string;
  };
}

export interface PRDMetadata {
  productName?: string;
  phase?: string;
  completedSections?: string[];
  questionCount: number;
}

// ============================================================
// Unified Message Format — Provider-neutral
// ============================================================

export interface UnifiedMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  attachments?: { data: string; mimeType: string }[];
}

// ============================================================
// Conversion Helpers: GeminiContent <-> UnifiedMessage
// ============================================================

/**
 * Convert Gemini-native history to the provider-neutral format.
 */
export function toUnifiedMessages(geminiHistory: GeminiContent[]): UnifiedMessage[] {
  return geminiHistory.map((entry) => {
    // Extract text from parts
    const textParts = entry.parts
      .filter((p) => p.text)
      .map((p) => p.text!)
      .join('');

    // Extract attachments
    const attachments = entry.parts
      .filter((p) => p.inlineData)
      .map((p) => ({
        data: p.inlineData!.data,
        mimeType: p.inlineData!.mimeType,
      }));

    return {
      role: entry.role === 'model' ? 'assistant' as const : 'user' as const,
      content: textParts,
      attachments: attachments.length > 0 ? attachments : undefined,
    };
  });
}

/**
 * Convert provider-neutral messages back to Gemini-native format.
 */
export function toGeminiContents(messages: UnifiedMessage[]): GeminiContent[] {
  return messages
    .filter((m) => m.role !== 'system')
    .map((msg) => {
      const parts: GeminiPart[] = [{ text: msg.content }];

      if (msg.attachments) {
        for (const att of msg.attachments) {
          parts.push({ inlineData: { data: att.data, mimeType: att.mimeType } });
        }
      }

      return {
        role: msg.role === 'assistant' ? 'model' as const : 'user' as const,
        parts,
      };
    });
}
