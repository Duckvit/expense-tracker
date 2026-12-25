import { GoogleGenAI, type ContentListUnion, type GenerateContentConfig } from '@google/genai';
import { env } from '../env.js';
import { HttpError } from './errors.js';

const client = env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: env.GEMINI_API_KEY }) : null;

export async function generate(contents: ContentListUnion, config: GenerateContentConfig): Promise<string> {
  if (!client) throw new HttpError(503, 'Chưa cấu hình GEMINI_API_KEY trong .env');
  try {
    const res = await client.models.generateContent({ model: env.GEMINI_MODEL, contents, config });
    if (res.text) return res.text;
  } catch (error) {
    console.error('Gemini:', error instanceof Error ? error.message : error);
  }
  throw new HttpError(502, 'Gemini chưa trả lời được. Xem log server.');
}
