// ============================================================
// withRetry — Exponential backoff retry utility for AI API calls
// Based on the ai-service-integration skill template
// ============================================================

interface RetryConfig {
  /** Maximum number of retry attempts (default: 3) */
  maxRetries: number;
  /** Base delay in ms before first retry (default: 1000) */
  retryDelayMs: number;
  /** Request timeout in ms (default: 30000) */
  timeoutMs: number;
}

const DEFAULT_CONFIG: RetryConfig = {
  maxRetries: 3,
  retryDelayMs: 1000,
  timeoutMs: 30000,
};

/**
 * Execute an async function with retry logic and exponential backoff.
 * Automatically retries on transient errors (e.g., rate limits, network failures).
 * Does NOT retry on non-retryable errors (auth failures, invalid arguments).
 *
 * @param fn - The async function to execute
 * @param config - Optional retry configuration
 * @returns The result of the async function
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  config: Partial<RetryConfig> = {}
): Promise<T> {
  const { maxRetries, retryDelayMs, timeoutMs } = { ...DEFAULT_CONFIG, ...config };
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await Promise.race([
        fn(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`Request timed out after ${timeoutMs}ms`)), timeoutMs)
        ),
      ]);
      return result;
    } catch (error: unknown) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Don't retry on non-retryable errors
      if (isNonRetryableError(error)) {
        throw lastError;
      }

      if (attempt < maxRetries) {
        const delay = retryDelayMs * Math.pow(2, attempt - 1); // Exponential backoff
        console.warn(`[withRetry] Attempt ${attempt}/${maxRetries} failed, retrying in ${delay}ms:`, lastError.message);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError ?? new Error('All retries exhausted');
}

/**
 * Determine if an error should NOT be retried.
 * Auth errors and invalid argument errors are non-retryable.
 */
function isNonRetryableError(error: unknown): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return (
      message.includes('invalid api key') ||
      message.includes('unauthorized') ||
      message.includes('invalid_argument') ||
      message.includes('authentication required') ||
      message.includes('permission denied')
    );
  }
  // Check for HTTP status-like objects
  if (error !== null && typeof error === 'object' && 'status' in error) {
    const status = (error as { status: number }).status;
    // 4xx errors (except 429 rate limit) are non-retryable
    return status >= 400 && status < 500 && status !== 429;
  }
  return false;
}

// ============================================================
// Token Usage Tracking
// ============================================================

interface TokenUsage {
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  timestamp: string;
}

/**
 * Log token usage for cost tracking and monitoring.
 * In development, logs to console. Can be extended to log to Firestore in production.
 *
 * @param usage - Token usage data from an AI response
 */
export function logTokenUsage(usage: TokenUsage): void {
  const costEstimate = estimateCost(usage);

  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    console.log(
      `[TokenUsage] ${usage.provider}/${usage.model}: ${usage.inputTokens} in + ${usage.outputTokens} out = ${usage.totalTokens} total (~$${costEstimate.toFixed(6)})`
    );
  }

  // TODO: In production, persist to Firestore for cost analytics
  // await tokenUsageService.log(usage);
}

/**
 * Rough cost estimation based on provider pricing.
 * These are approximate and should be updated as pricing changes.
 */
function estimateCost(usage: TokenUsage): number {
  const rates: Record<string, { input: number; output: number }> = {
    gemini: { input: 0.000001, output: 0.000002 },
    claude: { input: 0.000003, output: 0.000015 },
    openai: { input: 0.000003, output: 0.000006 },
    grok: { input: 0.000005, output: 0.000015 },
  };

  const rate = rates[usage.provider] ?? { input: 0.000003, output: 0.000006 };
  return usage.inputTokens * rate.input + usage.outputTokens * rate.output;
}
