require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MODELS_TO_TRY = ['gemini-3.8-flash', 'gemini-3.6-flash'];

function isTransient(err) {
  const m = (err && err.message) || '';
  return m.includes('503') || m.includes('UNAVAILABLE') || m.includes('429') || m.includes('overloaded');
}

async function generateWithRetry(client, model, contents, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[${model}] attempt ${attempt}...`);
      const res = await client.models.generateContent({
        model,
        contents,
      });
      return res.text;
    } catch (err) {
      const transient = isTransient(err);
      console.warn(`[${model}] attempt ${attempt} failed:`, err.message);

      if (!transient || attempt === maxRetries) throw err;

      const wait = 2 ** attempt * 1000 + Math.floor(Math.random() * 1000);
      console.warn(`[${model}] retrying in ${Math.round(wait / 1000)}s...`);
      await delay(wait);
    }
  }
}

async function generateWithFallback(client, models, contents) {
  let lastErr;
  for (const model of models) {
    try {
      return await generateWithRetry(client, model, contents);
    } catch (err) {
      lastErr = err;
      console.warn(`Model ${model} failed after retries. Trying next model...`);
    }
  }
  throw lastErr || new Error('All models failed.');
}

async function main() {
  const client = new GoogleGenAI({});
  const prompt = 'Reply with exactly this JSON and nothing else: {"ok":true,"msg":"key works"}';

  try {
    const text = await generateWithFallback(client, MODELS_TO_TRY, prompt);
    console.log('\n✅ SUCCESS:\n', text);
  } catch (err) {
    console.error('\n❌ FAILED:', err.message);
    process.exit(1);
  }
}

main();