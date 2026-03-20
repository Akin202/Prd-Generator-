"use strict";
// ============================================================
// Firebase Cloud Functions — Architect Pro
// Clean barrel export: one function per file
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
exports.embedAndStore = exports.queryPRDContext = exports.freeGenerate = exports.proxyLLM = void 0;
const admin = __importStar(require("firebase-admin"));
// Initialize Firebase Admin (must happen before function imports)
admin.initializeApp();
// ---- Export all Cloud Functions ----
var proxyLLM_1 = require("./proxyLLM");
Object.defineProperty(exports, "proxyLLM", { enumerable: true, get: function () { return proxyLLM_1.proxyLLM; } });
var freeGenerate_1 = require("./freeGenerate");
Object.defineProperty(exports, "freeGenerate", { enumerable: true, get: function () { return freeGenerate_1.freeGenerate; } });
var queryPRDContext_1 = require("./queryPRDContext");
Object.defineProperty(exports, "queryPRDContext", { enumerable: true, get: function () { return queryPRDContext_1.queryPRDContext; } });
var embedAndStore_1 = require("./embedAndStore");
Object.defineProperty(exports, "embedAndStore", { enumerable: true, get: function () { return embedAndStore_1.embedAndStore; } });
//# sourceMappingURL=index.js.map