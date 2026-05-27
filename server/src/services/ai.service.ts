import {
  GoogleGenerativeAI,
  Schema,
  SchemaType,
} from '@google/generative-ai';
import { AppError } from '../utils/appError';

const FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-flash-latest',
];

/** Gemini JSON schema — correctAnswer is required on every question at generation time. */
const PAPER_RESPONSE_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    sections: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          label: { type: SchemaType.STRING },
          title: { type: SchemaType.STRING },
          questions: {
            type: SchemaType.ARRAY,
            items: {
              type: SchemaType.OBJECT,
              properties: {
                text: { type: SchemaType.STRING },
                difficulty: { type: SchemaType.STRING },
                marks: { type: SchemaType.NUMBER },
                type: { type: SchemaType.STRING },
                correctAnswer: { type: SchemaType.STRING },
              },
              required: ['text', 'difficulty', 'marks', 'correctAnswer'],
            },
          },
        },
        required: ['questions'],
      },
    },
  },
  required: ['sections'],
} satisfies Schema;

let geminiClient: GoogleGenerativeAI | null = null;

const getGeminiClient = (): GoogleGenerativeAI => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new AppError(
      'GEMINI_API_KEY is not set. Get a key from https://aistudio.google.com/apikey',
      500
    );
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenerativeAI(apiKey);
  }

  return geminiClient;
};

const getModelsToTry = (): string[] => {
  const preferred = process.env.GEMINI_MODEL?.trim();
  if (!preferred) return FALLBACK_MODELS;
  return [preferred, ...FALLBACK_MODELS.filter((m) => m !== preferred)];
};

const isRetryable = (error: unknown): boolean => {
  const err = error as { status?: number; message?: string };
  if (err.status === 503 || err.status === 429) return true;
  return (
    err.message?.includes('high demand') === true ||
    err.message?.includes('quota') === true ||
    err.message?.includes('429') === true
  );
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const getAIErrorMessage = (error: unknown): string => {
  if (error instanceof AppError) return error.message;

  const err = error as { status?: number; message?: string };

  if (err.status === 503 || err.message?.includes('high demand')) {
    return 'Gemini is busy (503). Wait a minute and try again, or switch GEMINI_MODEL in .env';
  }
  if (err.status === 429 || err.message?.includes('quota')) {
    return 'Gemini quota exceeded. Wait 1 minute or enable billing at https://aistudio.google.com/apikey';
  }
  if (err.status === 401 || err.status === 403) {
    return 'Invalid Gemini API key. Check GEMINI_API_KEY in .env';
  }
  if (err.message?.includes('API key not valid')) {
    return 'Invalid Gemini API key. Get a new key from https://aistudio.google.com/apikey';
  }

  if (error instanceof Error) return error.message;

  return 'Failed to generate questions from AI';
};

interface CallModelOptions {
  temperature?: number;
  usePaperSchema?: boolean;
}

const callModel = async (
  modelName: string,
  prompt: string,
  options: CallModelOptions = {}
): Promise<string> => {
  const { temperature = 0.7, usePaperSchema = false } = options;
  const genAI = getGeminiClient();

  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: usePaperSchema
      ? 'You are an expert exam paper generator. Return valid JSON only. Every question MUST include correctAnswer (stored in the database for the answer key). MCQ correctAnswer is one letter A-D. Short/long correctAnswer is the full model answer. Never put answers inside question text.'
      : 'You are an AI question paper generator. Always return valid JSON only matching the requested schema. No markdown, no code fences.',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature,
      ...(usePaperSchema ? { responseSchema: PAPER_RESPONSE_SCHEMA } : {}),
    },
  });

  const result = await model.generateContent(prompt);
  const content = result.response.text();

  if (!content?.trim()) {
    throw new AppError('Gemini returned an empty response', 502);
  }

  return content;
};

export const generateQuestions = async (
  prompt: string,
  options?: { temperature?: number; usePaperSchema?: boolean }
): Promise<string> => {
  const models = getModelsToTry();
  const temperature = options?.temperature ?? 0.7;
  const usePaperSchema = options?.usePaperSchema ?? false;
  let lastError: unknown;

  for (const modelName of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Gemini: trying ${modelName} (attempt ${attempt})`);
        const out = await callModel(modelName, prompt, { temperature, usePaperSchema });
        return out;
      } catch (error) {
        lastError = error;
        if (!isRetryable(error)) break;
        console.warn(`Gemini ${modelName} attempt ${attempt} failed, retrying...`);
        await sleep(2000 * attempt);
      }
    }
    if (lastError && !isRetryable(lastError)) break;
  }

  const message = getAIErrorMessage(lastError);
  console.error('Gemini error (all models):', message);
  throw new AppError(message, 502);
};

/** Generate a full paper JSON with required correctAnswer on each question (saved to DB). */
export const generateAssignmentPaper = (prompt: string): Promise<string> =>
  generateQuestions(prompt, { temperature: 0.55, usePaperSchema: true });
