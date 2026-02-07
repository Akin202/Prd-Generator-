// Agent layer barrel export
export { AgentService } from './AgentService';
export { ConversationManager } from './ConversationManager';
export { parsePRDFromResponse } from './PRDParser';
export { SYSTEM_INSTRUCTION } from './prompts/systemPrompt';
export { getPhaseContext } from './prompts/phasePrompts';
export type { AgentResponse, StreamChunk, AgentConfig } from './types';
