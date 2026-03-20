import { getFirestore } from 'firebase-admin/firestore';

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 50; // 50 requests per hour per user

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

export async function checkRateLimit(uid: string): Promise<RateLimitResult> {
  const db = getFirestore();
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const ref = db.collection('rateLimits').doc(uid);

  return db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    const data = doc.data();

    const recentRequests: number[] = (data?.requests ?? [])
      .filter((ts: number) => ts > windowStart);

    if (recentRequests.length >= RATE_LIMIT_MAX) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: new Date(recentRequests[0] + RATE_LIMIT_WINDOW_MS),
      };
    }

    recentRequests.push(now);
    tx.set(ref, { requests: recentRequests }, { merge: true });

    return {
      allowed: true,
      remaining: RATE_LIMIT_MAX - recentRequests.length,
      resetAt: new Date(now + RATE_LIMIT_WINDOW_MS),
    };
  });
}
