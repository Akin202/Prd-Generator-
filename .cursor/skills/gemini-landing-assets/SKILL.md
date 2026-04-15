---
name: gemini-landing-assets
description: >-
  Generate or iterate on landing/marketing images using the Gemini API (Imagen)
  via a local Node script. Use when creating hero art, toybox-style device
  mockups, or PRD-themed illustrations for Architect Pro—never from browser
  code or committed API keys.
---

# Gemini landing assets (Imagen)

## When to apply

- User asks for generated hero images, 3D-style marketing frames, or toybox/PRD-themed artwork for the landing page.
- Replacing placeholders under `public/landing/` or producing new campaign assets.

## Rules

1. **Keys**: Use `GEMINI_API_KEY` from the developer machine environment or project root `.env` (gitignored). Never embed keys in frontend code, skills, or commits.
2. **Execution**: Run image generation **only** via `scripts/generate-landing-asset.mjs` at the repository root (Node.js), not from the React app.
3. **Output**: Default write location is `public/landing/generated/` (gitignored). Commit curated files only when the team explicitly promotes them (e.g. copy to `public/landing/` with a stable name and `git add -f` if needed).
4. **API**: Uses `GoogleGenAI` from `@google/genai` and `ai.models.generateImages`. Model ID and parameters must match [current Imagen / Gemini image docs](https://ai.google.dev/gemini-api/docs/imagen); if generation fails, check model availability for the API key tier.

## Prompt templates (Architect Pro — Toybox)

Use a **single cohesive story** (workshop desk + frosted handheld “screen” + matte plastic blocks + paper spec cards). Do **not** request real trademarks, logos, or branded consoles.

**Base style (append to every prompt):**

> Product illustration, soft studio lighting, matte plastic toy blocks with studs, frosted glass handheld frame suggesting a screen, paper PRD sticky notes, muted sage and cyan accents, dark neutral background, no text logos, no brand names, high detail, 16:9.

**Example prompts:**

- Hero: “Isometric stack of four muted-color toy blocks labeled abstractly as data layers, inside a translucent frosted device bezel, gentle shadows, blueprint workshop desk.”
- PRD strip: “Flat lay of paper cards with faint monospace lines suggesting markdown sections, tape corners, warm off-white paper on dark desk.”

## Commands

```bash
# From repo root; loads .env automatically if present
node scripts/generate-landing-asset.mjs "YOUR PROMPT HERE" optional-filename.png
```

## After generation

- Optimize large PNGs if needed (external tools).
- Reference images in the app with paths like `/landing/generated/<file>.png` only after moving or copying from generated folder into a versioned path the team agrees to ship.
