import type { PolicyAnalysisResult } from '../data/plans';

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

export async function analyzePolicyScheduleFile(file: File): Promise<PolicyAnalysisResult> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Please upload a PDF, PNG, JPG, or WebP file (max 8 MB).');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('That file is larger than 8 MB. Please upload a smaller file.');
  }

  const dataUrl = await fileToDataUrl(file);
  const response = await fetch('/api/analyze-policy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileBase64: dataUrl,
      mimeType: file.type,
    }),
  });

  const payload = (await response.json()) as Partial<PolicyAnalysisResult> & { error?: string };
  if (!response.ok) {
    throw new Error(
      payload.error ||
        'Couldn’t read that file. Try a clearer PDF or photo, or enter your yearly premium instead.'
    );
  }

  return {
    insurer: payload.insurer || 'Your current insurer',
    planName: payload.planName || 'Current policy',
    annualPremiumInr: Number(payload.annualPremiumInr) || 0,
    sumInsuredLakhs: Number(payload.sumInsuredLakhs) || 10,
    coverIdx: typeof payload.coverIdx === 'number' ? payload.coverIdx : 1,
    roomRentNote: payload.roomRentNote || 'Check policy wording',
    copayNote: payload.copayNote || 'Check policy wording',
    waitingPeriodNote: payload.waitingPeriodNote || 'Check policy wording',
    strengths: Array.isArray(payload.strengths) ? payload.strengths : [],
    flags: Array.isArray(payload.flags) ? payload.flags : [],
    summary: payload.summary || '',
  };
}

export async function submitCallbackRequest(input: {
  name: string;
  mobile: string;
  preferredTime: string;
}): Promise<string> {
  const response = await fetch('/api/callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const payload = (await response.json()) as { message?: string; error?: string };
  if (!response.ok) {
    throw new Error(payload.error || 'Please check your details and try again.');
  }
  return payload.message || 'Thank you. We’ll reach out at your preferred time.';
}
