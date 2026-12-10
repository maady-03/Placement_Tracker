const { GoogleGenAI, Type } = require('@google/genai');
const OpenAI = require('openai');
const ApiError = require('../utils/ApiError');
const Project = require('../models/projectSchema');

// Initialize both clients
const geminiClient = new GoogleGenAI({});
const groqClient = new OpenAI({
  baseURL: 'https://api.groq.com/openai/v1',
  apiKey: process.env.GROQ_API_KEY,
});

const GEMINI_MODELS = ['gemini-3.6-flash', 'gemini-3.8-flash'];
// Updated Groq model to a currently supported one
const GROQ_MODEL = 'openai/gpt-oss-120b'; 
const TIMEOUT_MS = 30000;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    matchScore:    { type: Type.INTEGER },
    verdict:       { type: Type.STRING },
    matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
    strengths:     { type: Type.ARRAY, items: { type: Type.STRING } },
    suggestions:   { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['matchScore', 'verdict', 'matchedSkills', 'missingSkills', 'strengths', 'suggestions'],
};

const SYSTEM_PROMPT = `You are a senior technical recruiter and resume analyst.
Analyze a job description against a candidate profile and return a strict JSON assessment.
Rules:
- matchScore is 0-100. Be honest, not flattering.
- matchedSkills: only skills the candidate demonstrably has, based on their profile and projects.
- missingSkills: important skills required by the JD that the candidate lacks.
- strengths: 2-4 concrete reasons the candidate fits this JD (reference specific projects if relevant).
- suggestions: 2-4 specific, actionable improvements for this JD.
- verdict: one sentence.
Return JSON only. No markdown, no preamble.`;

async function buildCandidate(user) {
  const projects = await Project.find({ user: user._id }).lean();
  return {
    name: `${user.firstName} ${user.lastName || ''}`.trim(),
    college: user.profile?.college || '',
    branch: user.profile?.branch || '',
    graduationYear: user.profile?.graduationYear ?? null,
    cgpa: user.profile?.cgpa ?? null,
    skills: user.profile?.skills?.map(s => s.name) || [],
    targetRoles: user.profile?.targetRoles || [],
    about: user.profile?.about || '',
    links: user.profile?.links || {},
    projects: projects.map(p => ({
      title: p.title,
      description: p.description,
      techStack: p.techStack,
      links: { github: p.githubUrl, live: p.liveUrl }
    }))
  };
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new ApiError(504, 'AI request timed out')), ms)
    ),
  ]);
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isTransient(err) {
  const m = (err && err.message) || '';
  return m.includes('503') || m.includes('UNAVAILABLE') || m.includes('429') || m.includes('overloaded');
}

// --- GEMINI LOGIC ---
async function callGemini(model, userPrompt, maxRetries = 2) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const res = await withTimeout(
        geminiClient.models.generateContent({
          model,
          contents: userPrompt,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
            temperature: 0.2,
          },
        }),
        TIMEOUT_MS
      );
      return res.text;
    } catch (err) {
      if (err instanceof ApiError) throw err; // timeout
      if (!isTransient(err) || attempt === maxRetries) throw err;
      const wait = 2 ** attempt * 1000 + Math.floor(Math.random() * 1000);
      await delay(wait);
    }
  }
}

async function callWithGeminiFallback(userPrompt) {
  let lastErr;
  for (const model of GEMINI_MODELS) {
    try {
      const raw = await callGemini(model, userPrompt);
      return { raw, model };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('All Gemini models failed.');
}

// --- GROQ LOGIC ---
async function callGroq(userPrompt) {
  try {
    const completion = await withTimeout(
      groqClient.chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.2,
      }),
      TIMEOUT_MS
    );

    return {
      raw: completion.choices[0].message.content,
      model: GROQ_MODEL
    };
  } catch (error) {
    throw new Error(`Groq API failed: ${error.message}`);
  }
}

// --- MASTER FALLBACK ---
async function callWithFallback(userPrompt) {
  let lastErr;
  
  try {
    console.log('Trying Gemini...');
    return await callWithGeminiFallback(userPrompt);
  } catch (err) {
    lastErr = err;
    console.warn('Gemini failed, falling back to Groq...');
  }

  try {
    console.log('Trying Groq...');
    return await callGroq(userPrompt);
  } catch (err) {
    lastErr = err;
    console.warn('Groq also failed.');
  }

  throw new ApiError(502, 'AI providers unavailable after all fallbacks: ' + (lastErr?.message || 'unknown'));
}

// --- EXPORTED FUNCTION ---
exports.analyzeJD = async (user, jobDescription) => {
  if (!jobDescription || jobDescription.trim().length < 30) {
    throw new ApiError(400, 'Job description is too short to analyze.');
  }

  const candidate = await buildCandidate(user);

  const userPrompt =
    `JOB DESCRIPTION:\n${jobDescription}\n\n` +
    `CANDIDATE PROFILE AND PROJECTS (JSON):\n${JSON.stringify(candidate, null, 2)}\n\n` +
    `Return the JSON assessment.`;

  const { raw, model } = await callWithFallback(userPrompt);

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (_) {
    throw new ApiError(502, 'AI returned invalid JSON.');
  }

  return { ...parsed, model, generatedAt: new Date().toISOString() };
};