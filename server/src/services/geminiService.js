import { GoogleGenAI, Type } from '@google/genai';
import { env } from '../config/env.js';
import {
  GeminiAnalysisSchema,
  GeminiComplaintResponseSchema,
} from '../validators/schemas.js';

function getClient() {
  if (!env.geminiApiKey) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({ apiKey: env.geminiApiKey });
}

function mapGeminiError(err) {
  if (err?.statusCode) return err;
  if (err?.name === 'ZodError' || err instanceof SyntaxError) {
    const out = new Error('Gemini returned an unexpected response format. Please retry.');
    out.statusCode = 502;
    return out;
  }
  const msg = String(err?.message || '');
  const status = err?.status || err?.code;
  if (status === 429 || msg.includes('429') || msg.toLowerCase().includes('quota')) {
    const out = new Error('Gemini API rate limit reached. Please retry in a moment.');
    out.statusCode = 429;
    return out;
  }
  if (status === 404 || msg.toLowerCase().includes('not_found')) {
    const out = new Error(`Configured Gemini model (${env.geminiModel}) is unavailable.`);
    out.statusCode = 502;
    return out;
  }
  if (status === 401 || status === 403 || msg.toLowerCase().includes('api key')) {
    const out = new Error('Gemini API authentication failed. Check server GEMINI_API_KEY configuration.');
    out.statusCode = 502;
    return out;
  }
  const out = new Error('Unable to complete Gemini AI processing right now.');
  out.statusCode = 502;
  return out;
}

export async function analyzeCivicImage({ buffer, mimeType, language = 'en' }) {
  const ai = getClient();

  const prompt = `You are a civic infrastructure triage assistant for Indian cities (starting with Pune, Maharashtra).
Inspect the uploaded photograph carefully and determine whether it depicts a visible public civic or infrastructure issue.

Valid categories:
- ROADS (potholes, broken asphalt, road cave-ins, damaged speed breakers)
- WASTE (overflowing bins, illegal garbage dumping, uncollected waste)
- WATER (waterlogging, leaking pipes, broken water mains, open drains)
- LIGHTING (broken/unlit streetlights, exposed electrical poles/wires)
- FOOTPATH (broken pavement tiles, encroached/blocked pedestrian walkways)
- PUBLIC_SPACE (fallen trees, damaged park benches, unsafe public fixtures)
- OTHER (other visible civic/public safety issue)

Rules:
1. If the photo is blurry, completely dark, a selfie, indoor personal item, screenshot, or unrelated to public civic infrastructure, set is_civic_issue to false and explain clearly in reason.
2. Do NOT attempt to identify people, faces, license plates, or extract personal identities.
3. Keep description concise, factual, and objective (1-2 sentences).
4. Respond in JSON strictly matching the schema. Keep field values in ${
    language === 'mr' ? 'Marathi (except enum values)' : language === 'hi' ? 'Hindi (except enum values)' : 'English'
  }.`;

  try {
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: buffer.toString('base64'),
              },
            },
          ],
        },
      ],
      config: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            is_civic_issue: { type: Type.BOOLEAN },
            category: {
              type: Type.STRING,
              enum: ['ROADS', 'WASTE', 'WATER', 'LIGHTING', 'FOOTPATH', 'PUBLIC_SPACE', 'OTHER'],
            },
            severity: {
              type: Type.STRING,
              enum: ['LOW', 'MEDIUM', 'HIGH'],
            },
            description: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            safety_observations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            reason: { type: Type.STRING },
          },
          required: [
            'is_civic_issue',
            'category',
            'severity',
            'description',
            'confidence',
            'safety_observations',
            'reason',
          ],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error('Empty response from Gemini.');
    }

    const parsed = JSON.parse(rawText);
    return GeminiAnalysisSchema.parse(parsed);
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export async function generateFormalComplaint({
  category,
  severity,
  city,
  locality,
  description,
  safetyObservations = [],
  language = 'en',
}) {
  const ai = getClient();

  const langNames = {
    en: 'English',
    mr: 'Marathi (Devanagari script)',
    hi: 'Hindi (Devanagari script)',
  };

  const prompt = `Draft a clear, respectful, formal civic issue complaint letter on behalf of a resident using ONLY the citizen-verified facts below.
Language: ${langNames[language] || 'English'}

Verified Details:
- City: ${city}
- Locality / Landmark: ${locality}
- Category: ${category}
- Severity: ${severity}
- Description: ${description}
- Safety observations: ${safetyObservations.length ? safetyObservations.join('; ') : 'None noted'}

Requirements:
1. Write naturally and formally in ${langNames[language] || 'English'}.
2. Do NOT invent fake ward numbers, official ticket numbers, or claim automatic filing with any government portal.
3. Keep the body clear, polite, and actionable (around 90-180 words).
4. Return JSON with subject, complaintText, and language ("${language}").`;

  try {
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        temperature: 0.3,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            complaintText: { type: Type.STRING },
            language: { type: Type.STRING, enum: ['en', 'mr', 'hi'] },
          },
          required: ['subject', 'complaintText', 'language'],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error('Empty complaint response from Gemini.');
    }

    const parsed = JSON.parse(rawText);
    return GeminiComplaintResponseSchema.parse(parsed);
  } catch (err) {
    throw mapGeminiError(err);
  }
}
