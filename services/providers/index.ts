// ============================================================
// Provider Registry — Central registry for all LLM providers
// Auto-registers all providers on import
// ============================================================

import type { LLMProvider } from './types';
import type { ModelOption } from '../../utils/constants/api';
import { GeminiProvider } from './GeminiProvider';
import { ClaudeProvider } from './ClaudeProvider';
import { OpenAIProvider } from './OpenAIProvider';
import { GrokProvider } from './GrokProvider';

export class ProviderRegistry {
  private providers = new Map<string, LLMProvider>();

  /** Register a provider. */
  register(provider: LLMProvider): void {
    this.providers.set(provider.id, provider);
  }

  /** Get a provider by ID. */
  get(id: string): LLMProvider | undefined {
    return this.providers.get(id);
  }

  /** Get all registered providers. */
  getAll(): LLMProvider[] {
    return Array.from(this.providers.values());
  }

  /**
   * Get providers that have an API key configured.
   * Gemini is always "available" (uses env var or user key).
   */
  getAvailable(apiKeys: Record<string, string>): LLMProvider[] {
    return this.getAll().filter(
      (p) => p.id === 'gemini' || !!apiKeys[p.id]
    );
  }

  /** Get the default model for a given provider. */
  getDefaultModel(providerId: string): ModelOption | undefined {
    const provider = this.providers.get(providerId);
    return provider?.models[0];
  }
}

// ---- Singleton registry with all providers pre-registered ----

export const providerRegistry = new ProviderRegistry();
providerRegistry.register(new GeminiProvider());
providerRegistry.register(new ClaudeProvider());
providerRegistry.register(new OpenAIProvider());
providerRegistry.register(new GrokProvider());

// Re-export types for convenience
export type { LLMProvider, LLMStreamParams, StreamChunk, UnifiedMessage, UnifiedAttachment } from './types';
