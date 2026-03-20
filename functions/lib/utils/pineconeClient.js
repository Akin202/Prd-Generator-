"use strict";
// ============================================================
// Shared Pinecone & OpenAI Client Initialization
// Lazy-initialized to avoid cold start issues with missing keys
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_TOP_K = exports.EMBEDDING_MODEL = exports.PINECONE_NAMESPACE = exports.PINECONE_INDEX = void 0;
exports.getPinecone = getPinecone;
exports.getOpenAI = getOpenAI;
const functions = __importStar(require("firebase-functions"));
const pinecone_1 = require("@pinecone-database/pinecone");
const openai_1 = __importDefault(require("openai"));
exports.PINECONE_INDEX = process.env.PINECONE_INDEX || 'architect-pro-prd';
exports.PINECONE_NAMESPACE = 'prd-full';
exports.EMBEDDING_MODEL = 'text-embedding-3-small';
exports.DEFAULT_TOP_K = 5;
let pineconeClient = null;
let openaiClient = null;
/**
 * Get or create the Pinecone client.
 * Throws a Firebase HttpsError if the API key is not configured.
 */
function getPinecone() {
    var _a;
    if (!pineconeClient) {
        const apiKey = process.env.PINECONE_API_KEY || ((_a = functions.config().pinecone) === null || _a === void 0 ? void 0 : _a.api_key);
        if (!apiKey)
            throw new functions.https.HttpsError('failed-precondition', 'PINECONE_API_KEY not configured');
        pineconeClient = new pinecone_1.Pinecone({ apiKey });
    }
    return pineconeClient;
}
/**
 * Get or create the OpenAI client (used for embeddings).
 * Throws a Firebase HttpsError if the API key is not configured.
 */
function getOpenAI() {
    var _a;
    if (!openaiClient) {
        const apiKey = process.env.OPENAI_API_KEY || ((_a = functions.config().openai) === null || _a === void 0 ? void 0 : _a.api_key);
        if (!apiKey)
            throw new functions.https.HttpsError('failed-precondition', 'OPENAI_API_KEY not configured');
        openaiClient = new openai_1.default({ apiKey });
    }
    return openaiClient;
}
//# sourceMappingURL=pineconeClient.js.map