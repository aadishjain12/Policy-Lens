import { useState } from 'react';
import { Check } from 'lucide-react';
import { FlowingContourBackdrop } from '../components/FlowingContourBackdrop';
import { PolicyUploadPanel } from '../components/PolicyUploadPanel';
import { type PolicyAnalysisResult } from '../data/plans';

interface CheckMyPolicyPageProps {
  onNavigate: (path: string, auditDetails?: PolicyAnalysisResult | null) => void;
}

export function CheckMyPolicyPage({ onNavigate }: CheckMyPolicyPageProps) {
  const [manualPay, setManualPay] = useState<string>('28500');
  const [manualCoverIdx, setManualCoverIdx] = useState<number>(1);
  const [uploading, setUploading] = useState<boolean>(false);
  const [extractedAudit, setExtractedAudit] = useState<PolicyAnalysisResult | null>(null);

  const handleCheckNow = () => {
    const pay = manualPay.trim() || '24000';
    onNavigate(
      `/results?mode=own&adults=34,32&children=1&city=Mumbai&need=cost&cover=${manualCoverIdx}&pay=${encodeURIComponent(
        pay
      )}`,
      extractedAudit
    );
  };

  return (
    <main className="relative overflow-hidden flex-1 py-section-mobile md:py-section-desktop backdrop-lavender-wash">
      <FlowingContourBackdrop variant="page" />
      <div className="relative z-10 max-w-[720px] mx-auto px-md md:px-lg flex flex-col gap-xl">
        {/* Intro */}
        <div className="flex flex-col gap-sm">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Is your policy good enough?
          </h1>
          <p className="font-body text-body-lg text-light-muted max-w-prose">
            Upload your policy schedule PDF or photo, try a sample policy, or enter what you pay
            each year. We’ll tell you in plain words if it’s worth keeping or if better plans fit
            your needs.
          </p>
        </div>

        {/* Upload & Manual Card */}
        <section className="bg-light-card border border-light-border rounded-lg p-lg md:p-xl shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-lg">
          <PolicyUploadPanel
            manualPay={manualPay}
            onChangeManualPay={setManualPay}
            manualCoverIdx={manualCoverIdx}
            onChangeManualCoverIdx={setManualCoverIdx}
            extractedAudit={extractedAudit}
            onChangeExtractedAudit={setExtractedAudit}
            uploading={uploading}
            onChangeUploading={setUploading}
          />

          <div className="flex flex-wrap items-center gap-md">
            <button
              type="button"
              disabled={uploading}
              onClick={handleCheckNow}
              className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              {uploading ? 'Reading your policy…' : 'See my policy verdict'}
            </button>
            <a
              href="/find-my-plan?mode=own"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/find-my-plan?mode=own');
              }}
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              Add family ages for an exact comparison
            </a>
          </div>
        </section>

        {/* What We Look At */}
        <section className="bg-light-surface-subtle border border-light-border rounded-lg p-lg flex flex-col gap-md">
          <h2 className="font-headline text-headline-sm text-light-on-surface">What we look at</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-md text-body-md text-light-on-surface">
            <li className="flex items-start gap-sm">
              <Check className="w-4 h-4 text-success-text shrink-0 mt-1" aria-hidden="true" />
              <span>
                <strong>Price vs similar plans:</strong> Whether you could get comparable cover for
                less.
              </span>
            </li>
            <li className="flex items-start gap-sm">
              <Check className="w-4 h-4 text-success-text shrink-0 mt-1" aria-hidden="true" />
              <span>
                <strong>Room-rent limits:</strong> Caps that can cut your whole hospital claim, not
                just the room charge.
              </span>
            </li>
            <li className="flex items-start gap-sm">
              <Check className="w-4 h-4 text-success-text shrink-0 mt-1" aria-hidden="true" />
              <span>
                <strong>Co-pay:</strong> Any percentage of every claim you have to pay yourself.
              </span>
            </li>
            <li className="flex items-start gap-sm">
              <Check className="w-4 h-4 text-success-text shrink-0 mt-1" aria-hidden="true" />
              <span>
                <strong>Waiting periods &amp; cover size:</strong> Whether ₹10 lakh or more is safer
                for your family.
              </span>
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
