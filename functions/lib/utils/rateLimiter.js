"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkRateLimit = checkRateLimit;
const firestore_1 = require("firebase-admin/firestore");
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 50; // 50 requests per hour per user
async function checkRateLimit(uid) {
    const db = (0, firestore_1.getFirestore)();
    const now = Date.now();
    const windowStart = now - RATE_LIMIT_WINDOW_MS;
    const ref = db.collection('rateLimits').doc(uid);
    return db.runTransaction(async (tx) => {
        var _a;
        const doc = await tx.get(ref);
        const data = doc.data();
        const recentRequests = ((_a = data === null || data === void 0 ? void 0 : data.requests) !== null && _a !== void 0 ? _a : [])
            .filter((ts) => ts > windowStart);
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
//# sourceMappingURL=rateLimiter.js.map