import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);
const MAX_BASE64_BYTES = 12 * 1024 * 1024; // ~8 MB binary file in base64

interface AnalyzedPolicyPayload {
  isPolicyDocument: boolean;
  insurer: string;
  planName: string;
  annualPremiumInr: number;
  sumInsuredLakhs: number;
  roomRentNote: string;
  copayNote: string;
  waitingPeriodNote: string;
  strengths: string[];
  flags: string[];
  summary: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapCoverToIndex(lakhs: number): number {
  if (!Number.isFinite(lakhs) || lakhs <= 0) return 1;
  const options = [5, 10, 15, 25, 50];
  let bestIdx = 1;
  let bestDiff = Infinity;
  options.forEach((opt, idx) => {
    const diff = Math.abs(opt - lakhs);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '14mb' }));

  // Read-once policy schedule analyzer (PDF or image, nothing stored)
  app.post('/api/analyze-policy', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        fileBase64?: unknown;
        imageBase64?: unknown;
        mimeType?: unknown;
      };
      const mimeType = typeof body?.mimeType === 'string' ? body.mimeType.trim() : '';
      const rawPayload =
        typeof body?.fileBase64 === 'string'
          ? body.fileBase64.trim()
          : typeof body?.imageBase64 === 'string'
            ? body.imageBase64.trim()
            : '';

      if (!ALLOWED_MIME_TYPES.has(mimeType)) {
        res.status(400).json({
          error: 'Please upload a PDF, PNG, JPG, or WebP file (max 8 MB).',
        });
        return;
      }

      if (!rawPayload || rawPayload.length > MAX_BASE64_BYTES) {
        res.status(400).json({ error: 'File is missing or exceeds the 8 MB limit.' });
        return;
      }

      const base64Data = rawPayload.replace(/^data:[a-zA-Z0-9/+.-]+;base64,/, '');
      if (!/^[A-Za-z0-9+/=]+$/.test(base64Data)) {
        res.status(400).json({ error: 'Invalid file encoding. Please try another file.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Automatic policy reading is temporarily unavailable. Enter your yearly premium below or try a sample policy instead.',
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: [
                'Examine this file (PDF or image) to see if it is an Indian health insurance policy schedule, renewal notice, or policy summary.',
                'Extract the insurer name, plan name, annual premium in INR (numbers only, e.g. 28500), and sum insured / base cover in Lakhs (e.g. 10 for 10,00,000 or 10 Lakh).',
                'Also extract short plain-English notes for roomRentNote, copayNote, and waitingPeriodNote if visible (or state "Not specified on page 1" if omitted).',
                'List up to 3 strengths (e.g. "No room-rent restriction", "No mandatory co-pay") and up to 4 potential gaps or clauses to watch (e.g. "1% room-rent cap may trigger proportionate deductions", "20% co-pay applies").',
                'Write a 1–2 sentence plain-English summary for the policyholder.',
                'If the file is NOT a health insurance document or is too blurry to read any policy fields, set isPolicyDocument to false.',
              ].join(' '),
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a careful Indian health insurance policy schedule reader. Never invent values that are not legible. Always output valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isPolicyDocument: { type: Type.BOOLEAN },
              insurer: { type: Type.STRING },
              planName: { type: Type.STRING },
              annualPremiumInr: { type: Type.NUMBER },
              sumInsuredLakhs: { type: Type.NUMBER },
              roomRentNote: { type: Type.STRING },
              copayNote: { type: Type.STRING },
              waitingPeriodNote: { type: Type.STRING },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              flags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              summary: { type: Type.STRING },
            },
            required: [
              'isPolicyDocument',
              'insurer',
              'planName',
              'annualPremiumInr',
              'sumInsuredLakhs',
              'roomRentNote',
              'copayNote',
              'waitingPeriodNote',
              'strengths',
              'flags',
              'summary',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(422).json({
          error:
            'Couldn’t read that file. Try a clearer PDF or photo, or enter your yearly premium instead.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as AnalyzedPolicyPayload;
      if (
        !parsed.isPolicyDocument ||
        (!parsed.annualPremiumInr && !parsed.insurer && !parsed.planName)
      ) {
        res.status(422).json({
          error:
            'Couldn’t find health policy details in that file. Try a clearer PDF or photo, or enter your yearly premium instead.',
        });
        return;
      }

      res.json({
        insurer: parsed.insurer || 'Your current insurer',
        planName: parsed.planName || 'Current policy',
        annualPremiumInr: parsed.annualPremiumInr > 0 ? Math.round(parsed.annualPremiumInr) : 0,
        sumInsuredLakhs: parsed.sumInsuredLakhs > 0 ? parsed.sumInsuredLakhs : 10,
        coverIdx: mapCoverToIndex(parsed.sumInsuredLakhs),
        roomRentNote: parsed.roomRentNote || 'Check policy wording',
        copayNote: parsed.copayNote || 'Check policy wording',
        waitingPeriodNote: parsed.waitingPeriodNote || 'Check policy wording',
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : [],
        flags: Array.isArray(parsed.flags) ? parsed.flags.slice(0, 4) : [],
        summary: parsed.summary || '',
      });
    } catch (err) {
      console.error('Policy analysis failed:', err);
      res.status(500).json({
        error:
          'Couldn’t read that file. Try a clearer PDF or photo, or enter your yearly premium instead.',
      });
    }
  });

  // Optional callback request endpoint
  app.post('/api/callback', (req: Request, res: Response) => {
    const body = req.body as { name?: unknown; mobile?: unknown; preferredTime?: unknown };
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const rawMobile = typeof body?.mobile === 'string' ? body.mobile.trim() : '';
    const digits = rawMobile.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');

    if (!name || name.length > 100) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }

    if (!/^\d{10}$/.test(digits)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    res.json({
      ok: true,
      message: 'Thank you. We’ll reach out at your preferred time.',
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use(async (req: Request, res: Response, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const htmlPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Policy Lens server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
