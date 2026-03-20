"use strict";
// ============================================================
// freeGenerate — Free-Tier Gemini Cloud Function
// Uses server-side GEMINI_API_KEY for users without their own key.
// Tracks usage per user: max 3 PRD generations (≈50 messages).
// ============================================================
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.freeGenerate = void 0;
const functions = __importStar(require("firebase-functions"));
const genai_1 = require("@google/genai");
const firestore_1 = require("firebase-admin/firestore");
// ---- Config ----
const FREE_TIER_MAX_GENERATIONS = 3;
const FREE_TIER_MAX_MESSAGES = 50;
// ---- Cloud Function ----
exports.freeGenerate = functions
    .runWith({
    timeoutSeconds: 300,
    memory: '512MB',
})
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Sign in to use the free tier.');
    }
    const uid = context.auth.uid;
    const db = (0, firestore_1.getFirestore)();
    const usageRef = db.collection('freeUsage').doc(uid);
    // Check free tier limits
    const usageDoc = await usageRef.get();
    const usage = usageDoc.data() || { messageCount: 0, generationCount: 0 };
    if (usage.generationCount >= FREE_TIER_MAX_GENERATIONS) {
        return {
            error: `You've used all ${FREE_TIER_MAX_GENERATIONS} free PRD generations. Add your own API key in Settings to continue.`,
            freeUsage: {
                messagesUsed: usage.messageCount,
                messagesLimit: FREE_TIER_MAX_MESSAGES,
                generationsUsed: usage.generationCount,
                generationsLimit: FREE_TIER_MAX_GENERATIONS,
            },
        };
    }
    if (usage.messageCount >= FREE_TIER_MAX_MESSAGES) {
        return {
            error: `Free tier message limit reached (${FREE_TIER_MAX_MESSAGES}). Add your own API key in Settings to continue.`,
            freeUsage: {
                messagesUsed: usage.messageCount,
                messagesLimit: FREE_TIER_MAX_MESSAGES,
                generationsUsed: usage.generationCount,
                generationsLimit: FREE_TIER_MAX_GENERATIONS,
            },
        };
    }
    // Get server-side Gemini key
    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
        throw new functions.https.HttpsError('internal', 'Free tier is not configured. Server Gemini key missing.');
    }
    const { model, messages, systemInstruction, temperature } = data;
    if (!model || typeof model !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'model is required.');
    }
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        throw new functions.https.HttpsError('invalid-argument', 'messages must be a non-empty array.');
    }
    const safeTemp = typeof temperature === 'number' ? Math.min(Math.max(temperature, 0), 2) : 0.7;
    functions.logger.info('freeGenerate called', {
        uid,
        model,
        messageCount: messages.length,
        freeUsage: { messages: usage.messageCount, generations: usage.generationCount },
    });
    try {
        const ai = new genai_1.GoogleGenAI({ apiKey: geminiKey });
        // Convert messages to Gemini Content format
        const contents = messages.map((msg) => ({
            role: msg.role === 'model' ? 'model' : 'user',
            parts: [{ text: msg.content }],
        }));
        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                systemInstruction: systemInstruction || undefined,
                temperature: safeTemp,
            },
        });
        const text = response.text || '';
        // Check if this response contains a PRD (increment generation count)
        const hasPrd = text.toLowerCase().includes('[start_prd]');
        // Update usage counters
        await usageRef.set({
            messageCount: firestore_1.FieldValue.increment(1),
            generationCount: hasPrd ? firestore_1.FieldValue.increment(1) : usage.generationCount,
            lastUsed: firestore_1.FieldValue.serverTimestamp(),
        }, { merge: true });
        const updatedMessages = usage.messageCount + 1;
        const updatedGenerations = usage.generationCount + (hasPrd ? 1 : 0);
        return {
            text,
            freeUsage: {
                messagesUsed: updatedMessages,
                messagesLimit: FREE_TIER_MAX_MESSAGES,
                generationsUsed: updatedGenerations,
                generationsLimit: FREE_TIER_MAX_GENERATIONS,
            },
        };
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        functions.logger.error('freeGenerate error', { uid, model, error: errorMessage });
        return { error: `Generation failed: ${errorMessage}` };
    }
});
//# sourceMappingURL=freeGenerate.js.map