import React, { useState } from 'react';
import { Check, FileText, Lock, Upload, X } from 'lucide-react';
import {
  COVER_LABELS,
  SAMPLE_POLICIES,
  formatInr,
  type PolicyAnalysisResult,
} from '../data/plans';
import { analyzePolicyScheduleFile } from '../lib/policyApi';

interface PolicyUploadPanelProps {
  manualPay: string;
  onChangeManualPay: (value: string) => void;
  manualCoverIdx: number;
  onChangeManualCoverIdx: (idx: number) => void;
  extractedAudit: PolicyAnalysisResult | null;
  onChangeExtractedAudit: (audit: PolicyAnalysisResult | null) => void;
  uploading: boolean;
  onChangeUploading: (uploading: boolean) => void;
}

export function PolicyUploadPanel({
  manualPay,
  onChangeManualPay,
  manualCoverIdx,
  onChangeManualCoverIdx,
  extractedAudit,
  onChangeExtractedAudit,
  uploading,
  onChangeUploading,
}: PolicyUploadPanelProps) {
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [uploadIsError, setUploadIsError] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    onChangeUploading(true);
    setUploadIsError(false);
    setUploadedFileName(file.name);
    setUploadStatus(`Reading ${file.name}…`);

    try {
      const result = await analyzePolicyScheduleFile(file);
      onChangeExtractedAudit(result);
      if (result.annualPremiumInr > 0) {
        onChangeManualPay(String(result.annualPremiumInr));
      }
      if (typeof result.coverIdx === 'number') {
        onChangeManualCoverIdx(result.coverIdx);
      }
      setUploadStatus(
        `Extracted details from ${file.name}. Review the summary below or adjust the numbers if needed.`
      );
    } catch (err) {
      setUploadIsError(true);
      onChangeExtractedAudit(null);
      setUploadStatus(
        err instanceof Error
          ? err.message
          : 'Couldn’t read that file. Try a clearer PDF or photo, or enter your yearly premium below.'
      );
    } finally {
      onChangeUploading(false);
      e.target.value = '';
    }
  };

  const applySamplePolicy = (sampleId: string) => {
    const preset = SAMPLE_POLICIES.find((s) => s.id === sampleId);
    if (!preset) return;
    setUploadIsError(false);
    setUploadedFileName(`${preset.result.insurer} — ${preset.result.planName}`);
    onChangeExtractedAudit(preset.result);
    onChangeManualPay(String(preset.result.annualPremiumInr));
    onChangeManualCoverIdx(preset.result.coverIdx);
    setUploadStatus(`Loaded sample policy: ${preset.result.insurer} ${preset.result.planName}.`);
  };

  const clearExtracted = () => {
    onChangeExtractedAudit(null);
    setUploadedFileName('');
    setUploadStatus('');
    setUploadIsError(false);
  };

  return (
    <div className="flex flex-col gap-md">
      {/* Upload Dropzone */}
      <div>
        <label
          htmlFor="policy-schedule-file-input"
          className="border border-dashed border-light-primary rounded-md p-lg md:p-xl bg-light-surface-subtle text-center cursor-pointer hover:bg-light-primary-tint transition-colors flex flex-col items-center gap-sm focus-within:ring-2 focus-within:ring-light-primary focus-within:ring-offset-2"
        >
          <div className="w-11 h-11 rounded-full bg-light-primary-tint text-light-primary flex items-center justify-center">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-title text-title-md text-light-on-surface">
            {uploading ? 'Reading your policy schedule…' : 'Drop your policy schedule PDF or photo here'}
          </span>
          <span className="text-body-md text-light-muted max-w-md">
            We’ll extract your insurer, yearly premium, cover amount, and fine print such as room-rent caps or co-pay.
          </span>
          <span className="inline-flex items-center justify-center min-h-[40px] px-md py-xs rounded bg-light-card border border-light-border font-label text-label-lg text-light-primary whitespace-nowrap shrink-0 mt-xs">
            Choose PDF or image
          </span>
          <span className="text-body-sm text-light-muted">
            Supports PDF, PNG, JPG, or WebP up to 8 MB
          </span>
          <span className="inline-flex items-center gap-xs text-body-sm text-light-muted">
            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Read once in memory. Never stored or shared.</span>
          </span>
          <input
            id="policy-schedule-file-input"
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="sr-only"
          />
        </label>

        {/* Sample Policy Quick Test Strip */}
        <div className="mt-sm flex flex-wrap items-center gap-sm pt-xs">
          <span className="text-body-sm text-light-muted">No file handy? Try a sample:</span>
          {SAMPLE_POLICIES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={uploading}
              onClick={() => applySamplePolicy(sample.id)}
              className="inline-flex items-center gap-xs min-h-[36px] px-sm py-xs rounded border border-light-border bg-light-surface text-body-sm font-medium text-light-primary hover:bg-light-primary-tint hover:border-light-primary transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{sample.buttonLabel}</span>
            </button>
          ))}
        </div>

        {uploadStatus && (
          <p
            aria-live="polite"
            className={`text-body-sm mt-sm ${uploadIsError ? 'text-caution-text' : 'text-light-on-surface'}`}
          >
            {uploadStatus}
          </p>
        )}
      </div>

      {/* Extracted Policy Preview Card */}
      {extractedAudit && (
        <div className="rounded-md border border-light-primary bg-light-primary-tint p-md flex flex-col gap-sm">
          <div className="flex items-start justify-between gap-md">
            <div>
              <p className="text-body-sm text-light-on-primary-tint/80">
                {extractedAudit.isSample ? 'Sample policy loaded' : `Read from ${uploadedFileName || 'your schedule'}`}
              </p>
              <p className="font-title text-title-md text-light-on-primary-tint">
                {extractedAudit.insurer} — {extractedAudit.planName}
              </p>
            </div>
            <button
              type="button"
              onClick={clearExtracted}
              aria-label="Clear loaded policy"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-primary-tint/70 hover:bg-light-card hover:text-light-on-surface shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm text-body-sm bg-light-card border border-light-border rounded-sm p-sm">
            <div className="tabular-nums">
              <span className="block text-light-muted">Yearly premium</span>
              <span className="font-title text-light-on-surface">
                {extractedAudit.annualPremiumInr > 0
                  ? formatInr(extractedAudit.annualPremiumInr)
                  : 'Enter below'}
              </span>
            </div>
            <div>
              <span className="block text-light-muted">Cover amount</span>
              <span className="font-title text-light-on-surface">
                {COVER_LABELS[extractedAudit.coverIdx] || `₹${extractedAudit.sumInsuredLakhs} lakh`}
              </span>
            </div>
            <div>
              <span className="block text-light-muted">Room rent</span>
              <span className="font-medium text-light-on-surface">{extractedAudit.roomRentNote}</span>
            </div>
          </div>

          {extractedAudit.flags.length > 0 && (
            <div className="text-body-sm text-light-on-primary-tint">
              <p className="font-label text-label-sm mb-xs">Clauses spotted:</p>
              <ul className="space-y-1">
                {extractedAudit.flags.slice(0, 2).map((flag, i) => (
                  <li key={i} className="flex items-start gap-xs">
                    <Check className="w-4 h-4 text-caution-text shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Manual / Editable Premium & Cover Fields */}
      <div className="pt-md border-t border-light-border flex flex-col gap-md">
        <p className="font-title text-title-md text-light-on-surface">
          {extractedAudit ? 'Confirm or adjust your policy numbers' : 'Or enter your details manually'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <label htmlFor="manual-pay-input" className="flex flex-col gap-xs min-w-0">
            <span className="font-label text-label-lg text-light-on-surface">
              What you pay each year (₹)
            </span>
            <input
              id="manual-pay-input"
              type="number"
              min="0"
              inputMode="numeric"
              value={manualPay}
              onChange={(e) => onChangeManualPay(e.target.value)}
              placeholder="e.g. 24000"
              className="w-full min-w-0 min-h-[44px] px-md rounded border border-light-border bg-light-card text-light-on-surface text-body-lg tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
            />
          </label>
          <label htmlFor="manual-cover-select" className="flex flex-col gap-xs min-w-0">
            <span className="font-label text-label-lg text-light-on-surface">
              Current cover (sum insured)
            </span>
            <select
              id="manual-cover-select"
              value={String(manualCoverIdx)}
              onChange={(e) => onChangeManualCoverIdx(Number(e.target.value))}
              className="w-full min-w-0 min-h-[44px] px-md rounded border border-light-border bg-light-card text-light-on-surface text-body-lg focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
            >
              {COVER_LABELS.map((label, idx) => (
                <option key={label} value={String(idx)}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}
