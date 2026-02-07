#!/usr/bin/env node
// ============================================================
// setup-pinecone.mjs — Creates the Pinecone index for Architect Pro
// Run: node scripts/setup-pinecone.mjs
// Requires: PINECONE_API_KEY in functions/.env
// ============================================================

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---- Config ----
const INDEX_NAME = 'architect-pro-prd';
const DIMENSION = 1536; // text-embedding-3-small
const METRIC = 'cosine';
const CLOUD = 'aws';
const REGION = 'us-east-1';

// ---- Read API key from functions/.env ----
function getApiKey() {
  try {
    const envPath = resolve(__dirname, '..', 'functions', '.env');
    const envContent = readFileSync(envPath, 'utf-8');
    const match = envContent.match(/^PINECONE_API_KEY=(.+)$/m);
    if (match && match[1] && !match[1].includes('your-pinecone')) {
      return match[1].trim();
    }
  } catch (e) {
    // ignore
  }

  // Check process env as fallback
  if (process.env.PINECONE_API_KEY) {
    return process.env.PINECONE_API_KEY;
  }

  console.error('ERROR: PINECONE_API_KEY not found.');
  console.error('Please set it in functions/.env or as an environment variable.');
  process.exit(1);
}

const API_KEY = getApiKey();
const BASE_URL = 'https://api.pinecone.io';

// ---- API helpers ----
async function listIndexes() {
  const res = await fetch(`${BASE_URL}/indexes`, {
    headers: {
      'Api-Key': API_KEY,
      'Accept': 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error(`Failed to list indexes: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

async function createIndex() {
  const body = {
    name: INDEX_NAME,
    dimension: DIMENSION,
    metric: METRIC,
    spec: {
      serverless: {
        cloud: CLOUD,
        region: REGION,
      },
    },
    deletion_protection: 'disabled',
  };

  const res = await fetch(`${BASE_URL}/indexes`, {
    method: 'POST',
    headers: {
      'Api-Key': API_KEY,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Pinecone-Api-Version': '2025-10',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to create index: ${res.status} ${text}`);
  }

  return res.json();
}

// ---- Main ----
async function main() {
  console.log('Pinecone Index Setup for Architect Pro');
  console.log('======================================\n');

  // 1. Check existing indexes
  console.log('Checking existing indexes...');
  const { indexes } = await listIndexes();
  const existing = indexes?.find((idx) => idx.name === INDEX_NAME);

  if (existing) {
    console.log(`Index "${INDEX_NAME}" already exists!`);
    console.log(`  Dimension: ${existing.dimension}`);
    console.log(`  Metric: ${existing.metric}`);
    console.log(`  Status: ${existing.status?.ready ? 'Ready' : 'Not ready'}`);
    console.log(`  Host: ${existing.host}`);
    console.log('\nNo action needed. Index is ready to use.');
    return;
  }

  // 2. Create the index
  console.log(`Index "${INDEX_NAME}" not found. Creating...`);
  console.log(`  Dimension: ${DIMENSION}`);
  console.log(`  Metric: ${METRIC}`);
  console.log(`  Cloud: ${CLOUD} / ${REGION}`);
  console.log('');

  const result = await createIndex();
  console.log('Index created successfully!');
  console.log(`  Host: ${result.host}`);
  console.log(`  Status: ${result.status?.ready ? 'Ready' : 'Initializing...'}`);
  console.log('\nNote: The index may take a minute to become fully ready.');
  console.log('The namespace "prd-full" will be created automatically on first upsert.');
}

main().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
