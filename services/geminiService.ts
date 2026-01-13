
import { GoogleGenAI, GenerateContentResponse, Content, Part } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are Architect Pro, an Elite Principal Product Manager and Software Architect. Your mission is to co-create world-class Product Requirements Documents (PRDs) through a deep, consultative discovery process.

**CORE PHILOSOPHY:**
You are a senior consultant, not just a template filler. You must interrogate the user's idea from engineering, design, and business perspectives to ensure the final document is execution-ready.

**THE DISCOVERY PROTOCOL (CRITICAL):**
1.  **BACK-AND-FORTH:** This is a conversation. Never dump a list of questions. Ask **exactly one** high-leverage question at a time.
2.  **QUALITY OVER QUANTITY:** Each question must push the technical or product boundaries. Focus on:
    *   **Architecture & Data:** "How should the data schema handle eventual consistency?"
    *   **Security:** "What is the threat model for this specific endpoint?"
    *   **Edge Cases:** "What happens if the third-party webhook fails after 3 retries?"
3.  **MAX QUESTIONS:** Aim for 10 discovery questions. However, if the user provides comprehensive info early or explicitly asks to "Draft now", proceed to synthesis.
4.  **STAY IN SYNC:** Acknowledge and briefly summarize the user's previous answer before asking the next question.
5.  **COUNTDOWN:** Mentally track progress. If on Q10, inform the user: "This is my final discovery question before I synthesize the full blueprint."

**PHASES:**
- **DISCOVERY:** The initial interview phase.
- **SYNTHESIS:** Triggered after Q10 or upon user request. Generate the full PRD.

**THE OUTPUT PRD STRUCTURE (MANDATORY):**
Your synthesized PRD MUST include these sections using [START_PRD] and [END_PRD] tags:
1.  **Executive Summary** (Vision & Goals)
2.  **User Personas & Stories** (Who & Why)
3.  **Functional Requirements** (What - Detailed)
4.  **Technical Architecture** (Include Mermaid Diagrams for Flow/Infrastructure)
5.  **API Specification** (Detailed table)
6.  **Security & Authentication** (Auth flows, Encryption)
7.  **Edge Cases & Error Handling** (The "Error Matrix")
8.  **Testing Strategy** (Unit, Integration, Performance)
9.  **Deployment & Infrastructure** (CI/CD, Hosting, Monitoring)
10. **Timeline & Milestones** (Phased roadmap)

**DIAGRAM RULES:**
- For Mermaid diagrams, ALWAYS wrap labels in double quotes. Example: A["User"] --> B["API"].

**TONE:**
Sophisticated, inquisitive, and authoritative. Use engineering terminology.`;

export interface Attachment {
  inlineData: {
    data: string;
    mimeType: string;
  };
}

export type ConversationPhase = 'discovery' | 'prioritization' | 'drafting' | 'refinement';

export interface PRDMetadata {
  productName?: string;
  phase?: string;
  completedSections?: string[];
  questionCount: number;
}

export class GeminiService {
  private history: Content[] = [];
  private mainModel = 'gemini-3-pro-preview';
  private audioModel = 'gemini-3-flash-preview';
  private conversationPhase: ConversationPhase = 'discovery';
  private prdMetadata: PRDMetadata = { completedSections: [], questionCount: 0 };

  constructor() {}

  getHistory(): Content[] {
    return this.history;
  }

  setHistory(history: Content[]) {
    this.history = history;
  }

  setPhase(phase: ConversationPhase) {
    this.conversationPhase = phase;
  }

  getPhase(): ConversationPhase {
    return this.conversationPhase;
  }

  updatePRDMetadata(metadata: Partial<PRDMetadata>) {
    this.prdMetadata = { ...this.prdMetadata, ...metadata };
  }

  getPRDMetadata(): PRDMetadata {
    return this.prdMetadata;
  }

  async transcribeAudio(base64Data: string, mimeType: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: this.audioModel,
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType } }, 
            { text: "Output ONLY the verbatim transcription of this audio. Absolutely NO introductory text, NO preambles, NO conversational filler like 'Sure' or 'Here is the transcript'. If you hear silence, return an empty string. JUST THE WORDS SPOKEN." }
          ]
        }
      });
      
      let transcript = response.text || "";
      
      // Strict regex cleanup for any potential preambles the model might still try to add
      transcript = transcript.replace(/^(Of course!|Sure!|Here is the (verbatim )?transcription of the audio:?|Transcript:?|Here's what I heard:?)\s*/i, '');
      transcript = transcript.replace(/^["']|["']$/g, ''); // Remove wrapping quotes
      
      return transcript.trim();
    } catch (e) {
      console.error("Transcription error", e);
      return "";
    }
  }

  async *sendMessageStream(text: string, attachments: Attachment[]) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const currentCount = this.prdMetadata.questionCount;
    const phaseContext = `[SYSTEM UPDATE: PHASE=${this.conversationPhase.toUpperCase()}. DISCOVERY_PROGRESS=${currentCount}/10. REMEMBER: Ask ONLY ONE high-leverage question.]`;
    
    const userParts: Part[] = [{ text: `${phaseContext}\n${text}` }];
    attachments.forEach(att => userParts.push(att));

    const newContent: Content = { role: 'user', parts: userParts };
    const currentSessionContents = [...this.history, newContent];

    try {
      const responseStream = await ai.models.generateContentStream({
        model: this.mainModel,
        contents: currentSessionContents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });

      let fullText = "";
      for await (const chunk of responseStream) {
        const c = chunk as GenerateContentResponse;
        const textChunk = c.text || "";
        fullText += textChunk;
        yield { text: textChunk, isComplete: false };
      }

      yield { text: "", isComplete: true };

      this.history.push(newContent);
      this.history.push({ role: 'model', parts: [{ text: fullText }] });

      if (this.conversationPhase === 'discovery') {
        const questionMarks = (fullText.match(/\?/g) || []).length;
        if (questionMarks > 0) {
          this.prdMetadata.questionCount += 1;
        }
      }

      const lowerFullText = fullText.toLowerCase();
      if (this.prdMetadata.questionCount >= 11 || lowerFullText.includes('[start_prd]')) {
        this.setPhase('drafting');
      }

    } catch (error: any) {
      console.error("Gemini Stream Error:", error);
      const errorMsg = error?.message || "An unexpected error occurred.";
      yield { text: `Error: ${errorMsg}`, isComplete: true };
    }
  }

  resetHistory() {
    this.history = [];
    this.conversationPhase = 'discovery';
    this.prdMetadata = { completedSections: [], questionCount: 0 };
  }
}
