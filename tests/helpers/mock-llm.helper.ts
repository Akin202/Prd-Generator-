import type { Page } from '@playwright/test';

/** Mock Gemini API responses (called directly from browser) */
export async function mockGeminiResponse(page: Page, response: string) {
  await page.route('**/v1beta/models/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        candidates: [
          {
            content: {
              parts: [{ text: response }],
              role: 'model',
            },
          },
        ],
        usageMetadata: {
          promptTokenCount: 100,
          candidatesTokenCount: 200,
          totalTokenCount: 300,
        },
      }),
    });
  });
}

/** Mock Firebase Cloud Function proxy responses (Claude/OpenAI/Grok) */
export async function mockProxyLLMResponse(page: Page, response: string) {
  await page.route('**/proxyLLM', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        result: {
          text: response,
          usage: { inputTokens: 100, outputTokens: 200 },
        },
      }),
    });
  });
}

/** Sample PRD response with tags for testing PRD extraction */
export const MOCK_PRD_RESPONSE = `Great question! Based on our discussion, here's your PRD:

[START_PRD]
# Product Requirements Document

## 1. Executive Summary
A modern web application for task management.

## 2. Technical Architecture
\`\`\`mermaid
graph TD
    A[Client] --> B[API Gateway]
    B --> C[Service Layer]
    C --> D[Database]
\`\`\`

## 3. Data Models
| Field | Type | Description |
|-------|------|-------------|
| id | string | Unique identifier |
| name | string | Task name |
| status | enum | Task status |

## 4. API Endpoints
- GET /api/tasks - List all tasks
- POST /api/tasks - Create a task

## 5. Security Requirements
- JWT authentication
- Role-based access control
[END_PRD]`;

/** Sample discovery question response */
export const MOCK_DISCOVERY_RESPONSE = `That's a great start! Let me ask you a follow-up question:

**What is the primary target audience for this application?** Are you building for consumers (B2C), businesses (B2B), or internal teams? Understanding your users will help me tailor the technical requirements.`;
