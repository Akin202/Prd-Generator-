#!/usr/bin/env node
/**
 * Generates a marketing/landing image via Gemini Imagen API (server-side only).
 * Usage:
 *   node scripts/generate-landing-asset.mjs "your prompt" [output.png]
 * Requires GEMINI_API_KEY in environment or project root `.env`.
 *
 * @see https://ai.google.dev/gemini-api/docs/imagen
 */
import { mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

function loadDotEnv() {
  const envPath = join(root, '.env');
  if (!existsSync(envPath)) return;
  const text = readFileSync(envPath, 'utf8');
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

loadDotEnv();

const DEFAULT_MODEL = 'imagen-4.0-generate-001';

async function main() {
  const prompt = process.argv[2];
  const outArg = process.argv[3];

  if (!prompt) {
    console.error(
      'Usage: node scripts/generate-landing-asset.mjs "<prompt>" [output.png]',
    );
    process.exit(1);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Missing GEMINI_API_KEY (set in env or .env).');
    process.exit(1);
  }

  const outDir = join(root, 'public', 'landing', 'generated');
  mkdirSync(outDir, { recursive: true });
  const outFile =
    outArg && outArg.endsWith('.png')
      ? join(outDir, outArg.replace(/^.*\//, ''))
      : join(outDir, `asset-${Date.now()}.png`);

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateImages({
    model: DEFAULT_MODEL,
    prompt,
    config: {
      numberOfImages: 1,
      aspectRatio: '16:9',
      includeRaiReason: true,
    },
  });

  const first = response.generatedImages?.[0];
  const imageBytes = first?.image?.imageBytes;
  if (!imageBytes) {
    console.error('No image in response.', first?.raiFilteredReason ?? '');
    process.exit(1);
  }

  const buffer = Buffer.from(imageBytes, 'base64');
  writeFileSync(outFile, buffer);
  console.log('Wrote', outFile);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
