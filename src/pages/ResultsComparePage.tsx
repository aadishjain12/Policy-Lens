import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2 } from 'lucide-react';
import { FlowingContourBackdrop } from '../components/FlowingContourBackdrop';
import {
  COVER_LABELS,
  formatInr,
  rankPlans,
  type NeedId,
  type PolicyAnalysisResult,
  type RankedPlan,
} from '../data/plans';
import { submitCallbackRequest } from '../lib/policyApi';

interface ResultsComparePageProps {
  search: string;
  auditDetails: PolicyAnalysisResult | null;
  onNavigate: (path: string) => void;
}

type SortKey = 'match' | 'price' | 'claims';
type BenefitFilterKey = 'all' | 'no-cap' | 'mat' | 'cond' | 'restore';

const VALID_NEEDS = new Set<NeedId>(['cost', 'claims', 'mat', 'cond']);

const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: 'match', label: 'Best Match' },
  { id: 'price', label: 'Lowest Price' },
  { id: 'claims', label: 'Highest Claims' },
];

const BENEFIT_FILTERS: { id: BenefitFilterKey; label: string }[] = [
  { id: 'all', label: 'All Plans' },
  { id: 'no-cap', label: 'No Room-Rent Cap' },
  { id: 'mat', label: 'Maternity Cover' },
  { id: 'cond', label: 'Chronic Care' },
  { id: 'restore', label: 'Cover Refills' },
];

export function ResultsComparePage({
  search,
  auditDetails,
  onNavigate,
}: ResultsComparePageProps) {
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const mode = params.get('mode') === 'own' ? 'own' : 'new';
  const adults = useMemo(() => {
    const parsed = (params.get('adults') || '34,32')
      .split(',')
      .map(Number)
      .filter((n) => !Number.isNaN(n) && n > 0);
    return parsed.length > 0 ? parsed : [34, 32];
  }, [params]);
  const childrenCount = Math.max(0, Number(params.get('children') ?? '1') || 0);
  const isSolo = adults.length === 1 && childrenCount === 0;
  const audiencePhrase = isSolo ? 'you' : 'your family';

  const city = params.get('city') || 'Mumbai';
  const rawNeed = params.get('need') as NeedId | null;
  const need: NeedId = rawNeed && VALID_NEEDS.has(rawNeed) ? rawNeed : 'claims';
  const coverIdx = Math.min(4, Math.max(0, Number(params.get('cover') ?? '1') || 0));
  const manualPay = Number(params.get('pay') || '0');
  const insurerFilter = params.get('insurer') || '';

  const [sortBy, setSortBy] = useState<SortKey>('match');
  const [benefitFilter, setBenefitFilter] = useState<BenefitFilterKey>('all');

  const allRanked = useMemo(
    () => rankPlans(adults, childrenCount, city, need, coverIdx),
    [adults, childrenCount, city, need, coverIdx]
  );

  const baseInsurerPool = useMemo(() => {
    if (!insurerFilter) return allRanked;
    const matched = allRanked.filter((p) => p.insurer === insurerFilter);
    return matched.length > 0 ? matched : allRanked;
  }, [allRanked, insurerFilter]);

  const visiblePlans = useMemo(() => {
    const filtered = baseInsurerPool.filter((p: RankedPlan) => {
      if (benefitFilter === 'no-cap') return /no cap/i.test(p.roomRent);
      if (benefitFilter === 'mat') return p.tags.includes('mat');
      if (benefitFilter === 'cond') return p.tags.includes('cond');
      if (benefitFilter === 'restore') return /unlimited/i.test(p.restoration);
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price') {
      sorted.sort((a, b) => a.yearly - b.yearly);
    } else if (sortBy === 'claims') {
      sorted.sort((a, b) => b.claimsRatio - a.claimsRatio);
    }
    return sorted;
  }, [baseInsurerPool, benefitFilter, sortBy]);

  const bestFitSlug = allRanked[0]?.slug;

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(['care-supreme', 'reassure-3']);
  const [callbackName, setCallbackName] = useState('');
  const [callbackMobile, setCallbackMobile] = useState('');
  const [callbackTime, setCallbackTime] = useState('');
  const [callbackSubmitting, setCallbackSubmitting] = useState(false);
  const [callbackMessage, setCallbackMessage] = useState('');
  const [callbackIsError, setCallbackIsError] = useState(false);

  const compareSectionRef = useRef<HTMLElement | null>(null);

  const peopleSummary = useMemo(() => {
    if (isSolo) {
      return `You ${adults[0]}`;
    }
    const adultPart = adults
      .map((a, i) => (i === 0 ? `You ${a}` : i === 1 ? `Spouse ${a}` : `Adult ${a}`))
      .join(', ');
    const childPart =
      childrenCount > 0 ? `, Child ${childrenCount === 1 ? '4' : `×${childrenCount}`}` : '';
    return `${adultPart}${childPart}`;
  }, [adults, childrenCount, isSolo]);

  // Policy audit computations for mode === 'own'
  const cheapestPlan = useMemo(
    () => [...allRanked].sort((a, b) => a.yearly - b.yearly)[0],
    [allRanked]
  );
  const highestClaimsPlan = useMemo(
    () => [...allRanked].sort((a, b) => b.claimsRatio - a.claimsRatio)[0],
    [allRanked]
  );
  const enteredPay = manualPay > 0 ? manualPay : 24000;
  const savingsDiff = cheapestPlan ? enteredPay - cheapestPlan.yearly : 0;
  const isOverpaying = savingsDiff > 1500;
  const hasPolicyFlags = Boolean(
    auditDetails &&
      auditDetails.flags.some((f) =>
        /cap|limit|co-pay|copay|wait|proportionate|over|less/i.test(f)
      )
  );
  const needsAttention = isOverpaying || hasPolicyFlags;

  const toggleCompareSlug = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, slug];
    });
  };

  const chosenPlans = useMemo(
    () => allRanked.filter((p) => selectedSlugs.includes(p.slug)),
    [allRanked, selectedSlugs]
  );

  const compareSummary = useMemo(() => {
    if (chosenPlans.length < 2) return null;
    const cheapest = [...chosenPlans].sort((a, b) => a.yearly - b.yearly)[0];
    const priciest = [...chosenPlans].sort((a, b) => b.yearly - a.yearly)[0];
    const topClaims = [...chosenPlans].sort((a, b) => b.claimsRatio - a.claimsRatio)[0];
    return {
      diff: priciest.yearly - cheapest.yearly,
      topClaimsName: topClaims.name,
      topClaimsRatio: topClaims.claimsRatio,
    };
  }, [chosenPlans]);

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCallbackSubmitting(true);
    setCallbackIsError(false);
    setCallbackMessage('');
    try {
      const msg = await submitCallbackRequest({
        name: callbackName,
        mobile: callbackMobile,
        preferredTime: callbackTime,
      });
      setCallbackMessage(msg);
      setCallbackName('');
      setCallbackMobile('');
      setCallbackTime('');
    } catch (err) {
      setCallbackIsError(true);
      setCallbackMessage(
        err instanceof Error ? err.message : 'Please enter your name and 10-digit mobile number.'
      );
    } finally {
      setCallbackSubmitting(false);
    }
  };

  const scrollToCompare = () => {
    compareSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetFilters = () => {
    setBenefitFilter('all');
    setSortBy('match');
    if (insurerFilter) {
      onNavigate('/results');
    }
  };

  const auditVerdictHeadline = useMemo(() => {
    if (isOverpaying && hasPolicyFlags) {
      return `You may be overpaying by about ${formatInr(savingsDiff)}/yr and have gaps to watch`;
    }
    if (isOverpaying) {
      return `You could pay about ${formatInr(savingsDiff)} less a year`;
    }
    if (hasPolicyFlags) {
      return 'Competitive price, but check these clauses in your policy';
    }
    return 'Your current policy looks like good value';
  }, [isOverpaying, hasPolicyFlags, savingsDiff]);

  return (
    <main className="relative overflow-hidden flex-1 py-section-mobile md:py-xl backdrop-lavender-wash pb-28">
      <FlowingContourBackdrop variant="page" />
      <div className="relative z-10 max-w-[920px] mx-auto px-md md:px-lg flex flex-col gap-lg">
        {/* Header Block */}
        <div className="flex flex-col gap-xs pb-md border-b border-light-border">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            {mode === 'own'
              ? 'How your policy compares'
              : isSolo
                ? 'Plans that fit you'
                : 'Plans that fit your family'}
          </h1>
          <div className="flex flex-wrap items-center gap-sm text-body-lg text-light-muted">
            <span className="tabular-nums">
              {peopleSummary} · {city} · {COVER_LABELS[coverIdx]}
            </span>
            <a
              href={`/find-my-plan${mode === 'own' ? '?mode=own' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/find-my-plan${mode === 'own' ? '?mode=own' : ''}`);
              }}
              className="font-label text-label-lg text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              Change
            </a>
            {insurerFilter && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-body-md text-light-on-surface">
                  Showing {insurerFilter}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('/results')}
                  className="font-label text-label-lg text-light-primary hover:underline"
                >
                  Show all plans
                </button>
              </>
            )}
          </div>
        </div>

        {/* Policy Verdict & Evaluation Banner (shown when mode === 'own') */}
        {mode === 'own' && cheapestPlan && (
          <section
            aria-label="Your policy verdict"
            className={`rounded-lg p-lg border border-light-border flex flex-col gap-md ${
              needsAttention ? 'bg-caution-bg' : 'bg-success-bg'
            }`}
          >
            <div className="flex items-start gap-sm">
              {needsAttention ? (
                <AlertTriangle
                  className="w-5 h-5 text-caution-text shrink-0 mt-1"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="w-5 h-5 text-success-text shrink-0 mt-1"
                  aria-hidden="true"
                />
              )}
              <div className="flex flex-col gap-xs">
                <p
                  className={`font-label text-label-sm ${
                    needsAttention ? 'text-caution-text' : 'text-success-text'
                  }`}
                >
                  {needsAttention ? 'Policy verdict · Review recommended' : 'Policy verdict · Good fit'}
                </p>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  {auditVerdictHeadline}
                </h2>
                <p className="text-body-md text-light-on-surface">
                  {auditDetails?.summary
                    ? auditDetails.summary
                    : isOverpaying
                      ? `${cheapestPlan.name} (${cheapestPlan.insurer}) is around ${formatInr(
                          cheapestPlan.yearly
                        )} a year for ${audiencePhrase} with no room-rent cap.`
                      : `Your current premium (${formatInr(
                          enteredPay
                        )} a year) is close to the lowest-priced options for ${audiencePhrase}.`}
                </p>
              </div>
            </div>

            {auditDetails && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm bg-light-card border border-light-border rounded-md p-md text-body-sm">
                <div>
                  <span className="block text-light-muted">Your policy</span>
                  <span className="font-title text-light-on-surface">
                    {auditDetails.insurer} · {auditDetails.planName}
                  </span>
                </div>
                <div>
                  <span className="block text-light-muted">Room rent</span>
                  <span className="font-medium text-light-on-surface">
                    {auditDetails.roomRentNote}
                  </span>
                </div>
                <div>
                  <span className="block text-light-muted">Co-pay &amp; wait</span>
                  <span className="font-medium text-light-on-surface">
                    {auditDetails.copayNote} · {auditDetails.waitingPeriodNote}
                  </span>
                </div>
              </div>
            )}

            {auditDetails && (auditDetails.strengths.length > 0 || auditDetails.flags.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-md pt-xs">
                {auditDetails.strengths.length > 0 && (
                  <div className="flex flex-col gap-xs">
                    <p className="font-label text-label-sm text-light-on-surface">
                      What works well
                    </p>
                    <ul className="space-y-1 text-body-sm text-light-on-surface">
                      {auditDetails.strengths.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-xs">
                          <Check
                            className="w-4 h-4 text-success-text shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {auditDetails.flags.length > 0 && (
                  <div className="flex flex-col gap-xs">
                    <p className="font-label text-label-sm text-light-on-surface">
                      Gaps to watch
                    </p>
                    <ul className="list-disc pl-md space-y-1 text-body-sm text-light-on-surface">
                      {auditDetails.flags.map((flag, idx) => (
                        <li key={idx}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Better-Plan Picks Summary */}
            <div className="pt-sm border-t border-light-border/70 flex flex-col gap-xs text-body-sm text-light-on-surface">
              <p>
                <strong>Better-suited alternatives below:</strong>{' '}
                {cheapestPlan.name} ({cheapestPlan.insurer}) at{' '}
                <span className="tabular-nums font-medium">{formatInr(cheapestPlan.yearly)}/yr</span>{' '}
                for lowest cost, or {highestClaimsPlan.name} ({highestClaimsPlan.insurer}) at{' '}
                <span className="tabular-nums font-medium">
                  {highestClaimsPlan.claimsRatio.toFixed(2)}%
                </span>{' '}
                claims settled.
              </p>
              <p className="text-light-muted tabular-nums">
                Entered premium: {formatInr(enteredPay)} a year · Cover: {COVER_LABELS[coverIdx]}.
                If switching, port your policy to keep waiting-period credits.
              </p>
            </div>
          </section>
        )}

        {/* Interactive Sort & Filter Toolbar */}
        <section
          aria-label="Sort and filter plans"
          className="bg-light-card border border-light-border rounded-lg p-md shadow-[0_2px_12px_rgba(70,40,110,0.04)] flex flex-col gap-md"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-md">
            <div className="flex flex-wrap items-center gap-xs" role="group" aria-label="Sort order">
              <span className="font-label text-label-sm text-light-muted mr-xs">Sort by:</span>
              {SORT_OPTIONS.map((opt) => {
                const active = sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSortBy(opt.id)}
                    className={
                      active
                        ? 'min-h-[38px] px-md py-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2'
                        : 'min-h-[38px] px-md py-xs rounded-full bg-light-surface-subtle text-light-on-surface border border-light-border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change hover:bg-light-primary-tint hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <p className="font-label text-label-sm text-light-muted tabular-nums">
              Showing {visiblePlans.length} of {baseInsurerPool.length} plans
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-xs pt-sm border-t border-light-border"
            role="group"
            aria-label="Filter by benefit"
          >
            <span className="font-label text-label-sm text-light-muted mr-xs">Filter:</span>
            {BENEFIT_FILTERS.map((flt) => {
              const active = benefitFilter === flt.id;
              return (
                <button
                  key={flt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBenefitFilter(flt.id)}
                  className={
                    active
                      ? 'min-h-[38px] px-md py-xs rounded-full bg-light-primary-tint text-light-primary border border-light-primary font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                      : 'min-h-[38px] px-md py-xs rounded-full bg-light-card text-light-on-surface border border-light-border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                  }
                >
                  {flt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Ranked Plan Cards */}
        <section className="flex flex-col gap-md" aria-label="Ranked health insurance plans">
          {visiblePlans.length === 0 ? (
            <div className="bg-light-card border border-light-border rounded-lg p-xl text-center flex flex-col items-center gap-md">
              <p className="font-title text-title-md text-light-on-surface">
                No plans match all active filters
              </p>
              <p className="text-body-md text-light-muted max-w-md">
                Try clearing your current benefit filter to inspect all ranked options for{' '}
                {audiencePhrase}.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                Reset filters
              </button>
            </div>
          ) : (
            visiblePlans.map((p) => {
              const isBest =
                p.slug === bestFitSlug &&
                !insurerFilter &&
                benefitFilter === 'all' &&
                sortBy === 'match';
              const textMuted = isBest ? 'text-light-on-primary-tint' : 'text-light-muted';
              const textMain = isBest ? 'text-light-on-primary-tint' : 'text-light-on-surface';
              const isChecked = selectedSlugs.includes(p.slug);
              const atLimit = !isChecked && selectedSlugs.length >= 3;
              const isStrongClaims = p.claimsRatio >= 94;

              return (
                <article
                  key={p.slug}
                  className={
                    isBest
                      ? 'bg-light-primary-tint border border-light-primary rounded-lg p-md md:p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-md'
                      : 'bg-light-card border border-light-border rounded-lg p-md md:p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-md'
                  }
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-sm">
                    <div>
                      {isBest && (
                        <span className="inline-block px-sm py-xs rounded-full bg-gold text-on-gold font-label text-label-sm mb-xs">
                          {mode === 'own' ? 'Best alternative for you' : 'Best fit for you'}
                        </span>
                      )}
                      <h2 className={`font-title text-title-md ${textMain}`}>{p.name}</h2>
                      <p className={`text-body-sm ${textMuted}`}>{p.insurer}</p>
                    </div>
                    <div className="sm:text-right tabular-nums">
                      <p className={`font-price text-price-lg ${textMain}`}>{formatInr(p.yearly)}</p>
                      <p className={`text-body-sm ${textMuted}`}>
                        a year · about {formatInr(p.monthly)} a month
                      </p>
                    </div>
                  </div>

                  <p className={`text-body-md ${textMain}`}>{p.why}</p>

                  <ul className={`flex flex-col gap-xs text-body-sm ${textMain}`}>
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-sm">
                        <Check className="w-4 h-4 text-success-text shrink-0" aria-hidden="true" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Structured Benefit Snapshot */}
                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-md pt-sm border-t border-light-border text-body-sm">
                    <div>
                      <dt className={textMuted}>Room rent</dt>
                      <dd className={`font-medium ${textMain}`}>{p.roomRent}</dd>
                    </div>
                    <div>
                      <dt className={textMuted}>Restoration</dt>
                      <dd className={`font-medium ${textMain}`}>{p.restoration}</dd>
                    </div>
                    <div>
                      <dt className={textMuted}>Bonus</dt>
                      <dd className={`font-medium ${textMain}`}>{p.noClaimBonus}</dd>
                    </div>
                    <div>
                      <dt className={textMuted}>Waiting period</dt>
                      <dd className={`font-medium ${textMain}`}>{p.waitingPeriod}</dd>
                    </div>
                  </dl>

                  {/* Claim Settlement Progress Bar + Compare Checkbox */}
                  <div className="pt-sm border-t border-light-border flex flex-col sm:flex-row sm:items-center justify-between gap-md">
                    <div className="flex-1 flex flex-col gap-xs min-w-0">
                      <div
                        className={`flex flex-wrap items-center justify-between gap-xs text-body-sm ${textMuted}`}
                      >
                        <span className={`font-medium tabular-nums ${textMain}`}>
                          Claims settled {p.claimsRatio.toFixed(2)}%
                        </span>
                        <span className="font-label text-label-sm">
                          {isStrongClaims
                            ? 'Strong claim track record'
                            : p.claimsRatio >= 90
                              ? 'Above 90% settled'
                              : 'Compare claim terms'}
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={Math.round(p.claimsRatio)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${p.name} claims settled ${p.claimsRatio.toFixed(2)}%`}
                        className="w-full h-2 rounded-full bg-light-border overflow-hidden"
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isStrongClaims ? 'bg-success-text' : 'bg-light-primary'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(0, p.claimsRatio))}%` }}
                        />
                      </div>
                      <div className={`flex flex-wrap items-center gap-xs text-body-sm ${textMuted}`}>
                        <span>{p.isQuoted ? 'Insurer-quoted rate' : 'Estimated price'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{p.copay}</span>
                      </div>
                    </div>

                    <label
                      className={`inline-flex items-center gap-sm min-h-[44px] px-sm shrink-0 ${
                        atLimit ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={atLimit}
                        onChange={() => toggleCompareSlug(p.slug)}
                        className="w-5 h-5 rounded border-light-border text-light-primary focus:ring-light-primary"
                      />
                      <span className={`font-label text-label-lg ${textMain}`}>Compare</span>
                    </label>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Side-by-Side Comparison Card */}
        {chosenPlans.length >= 2 && compareSummary && (
          <section
            ref={compareSectionRef}
            id="compare-section"
            className="flex flex-col gap-md pt-lg"
            aria-label="Side-by-side plan comparison"
          >
            <div className="bg-light-card border border-light-border rounded-lg p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-md">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface mb-xs">
                  Side-by-side comparison
                </h2>
                <p className="text-body-lg text-light-on-surface">
                  The cheapest costs {formatInr(compareSummary.diff)} a year less than the priciest.{' '}
                  {compareSummary.topClaimsName} settles the most claims (
                  {compareSummary.topClaimsRatio.toFixed(2)}%).
                </p>
              </div>
              <div className="w-full overflow-x-auto border border-light-border rounded-md">
                <table className="w-full text-left border-collapse min-w-[580px]">
                  <thead className="bg-light-surface-subtle border-b border-light-border">
                    <tr>
                      <th scope="col" className="p-md font-label text-label-sm text-light-muted">
                        Compare
                      </th>
                      {chosenPlans.map((c) => (
                        <th
                          key={c.slug}
                          scope="col"
                          className="p-md font-title text-title-md text-light-on-surface"
                        >
                          {c.name}
                          <span className="block font-body text-body-sm text-light-muted">
                            {c.insurer}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-border">
                    <tr>
                      <th scope="row" className="p-md font-label text-label-sm text-light-muted">
                        Price a year
                      </th>
                      {chosenPlans.map((c) => (
                        <td key={c.slug} className="p-md tabular-nums">
                          <span className="block font-price text-title-md text-light-on-surface">
                            {formatInr(c.yearly)}
                          </span>
                          <span className="text-body-sm text-light-muted">
                            {c.isQuoted ? 'insurer-quoted' : 'estimate'}
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="p-md font-label text-label-sm text-light-muted">
                        Claims settled
                      </th>
                      {chosenPlans.map((c) => (
                        <td
                          key={c.slug}
                          className="p-md tabular-nums text-body-md text-light-on-surface"
                        >
                          {c.claimsRatio.toFixed(2)}%
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="p-md font-label text-label-sm text-light-muted">
                        Room rent limit
                      </th>
                      {chosenPlans.map((c) => (
                        <td key={c.slug} className="p-md text-body-md text-light-on-surface">
                          {c.roomRent}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="p-md font-label text-label-sm text-light-muted">
                        Claim restoration
                      </th>
                      {chosenPlans.map((c) => (
                        <td key={c.slug} className="p-md text-body-md text-light-on-surface">
                          {c.restoration}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="p-md font-label text-label-sm text-light-muted">
                        No-claim bonus
                      </th>
                      {chosenPlans.map((c) => (
                        <td key={c.slug} className="p-md text-body-md text-light-on-surface">
                          {c.noClaimBonus}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="p-md font-label text-label-sm text-light-muted">
                        Co-pay
                      </th>
                      {chosenPlans.map((c) => (
                        <td key={c.slug} className="p-md text-body-md text-light-on-surface">
                          {c.copay}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="p-md font-label text-label-sm text-light-muted">
                        Waiting period
                      </th>
                      {chosenPlans.map((c) => (
                        <td key={c.slug} className="p-md text-body-md text-light-on-surface">
                          {c.waitingPeriod}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="p-md font-label text-label-sm text-light-muted">
                        Best for
                      </th>
                      {chosenPlans.map((c) => (
                        <td key={c.slug} className="p-md text-body-md text-light-on-surface">
                          {c.bestFor}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th
                        scope="row"
                        className="p-md font-label text-label-sm text-light-muted align-top"
                      >
                        What you get
                      </th>
                      {chosenPlans.map((c) => (
                        <td key={c.slug} className="p-md text-body-sm text-light-on-surface">
                          <ul className="list-disc pl-md space-y-1">
                            {c.features.map((f) => (
                              <li key={f}>{f}</li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Footnote & Start Over */}
        <div className="pt-md border-t border-light-border flex flex-col gap-sm text-body-sm text-light-muted">
          <p>
            “Insurer-quoted” prices come from rates the insurer quoted in October 2026 (Niva Bupa
            ReAssure 3.0, ages 25–50, ₹5 or ₹10 lakh). Other prices are estimates scaled from
            published sample premiums, so your exact price may differ. Claim settlement ratios are
            insurer-level, FY 2025–26, as published by PolicyX.
          </p>
          <div>
            <a
              href="/find-my-plan"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/find-my-plan');
              }}
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              Start over
            </a>
          </div>
        </div>

        {/* Quiet Optional Card: Want to talk to a person? */}
        <section
          className="bg-light-surface-subtle border border-light-border rounded-lg p-lg flex flex-col gap-md"
          aria-label="Optional callback request"
        >
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Want to talk to a person?
            </h2>
            <p className="text-body-md text-light-muted mt-xs">
              Optional. Share your details only if you would like a callback to walk through these
              plans.
            </p>
          </div>
          <form
            onSubmit={handleCallbackSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-md items-end"
          >
            <label className="flex flex-col gap-xs lg:col-span-3 min-w-0">
              <span className="font-label text-label-sm text-light-on-surface">Name</span>
              <input
                type="text"
                required
                value={callbackName}
                onChange={(e) => setCallbackName(e.target.value)}
                placeholder="Your name"
                className="w-full min-w-0 min-h-[44px] px-md rounded border border-light-border bg-light-card text-light-on-surface text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-xs lg:col-span-3 min-w-0">
              <span className="font-label text-label-sm text-light-on-surface">Mobile</span>
              <input
                type="tel"
                inputMode="numeric"
                required
                value={callbackMobile}
                onChange={(e) => setCallbackMobile(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full min-w-0 min-h-[44px] px-md rounded border border-light-border bg-light-card text-light-on-surface text-body-md tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-xs lg:col-span-4 min-w-0">
              <span className="font-label text-label-sm text-light-on-surface">
                Preferred time
              </span>
              <input
                type="text"
                value={callbackTime}
                onChange={(e) => setCallbackTime(e.target.value)}
                placeholder="e.g. Weekdays 4–6 pm"
                className="w-full min-w-0 min-h-[44px] px-md rounded border border-light-border bg-light-card text-light-on-surface text-body-md focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
              />
            </label>
            <div className="lg:col-span-2">
              <button
                type="submit"
                disabled={callbackSubmitting}
                className="w-full min-h-[44px] px-md rounded bg-light-card border border-light-border font-label text-label-lg text-light-on-surface whitespace-nowrap hover:bg-light-surface disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                {callbackSubmitting ? 'Sending…' : 'Request'}
              </button>
            </div>
          </form>
          {callbackMessage && (
            <p
              aria-live="polite"
              className={`text-body-sm ${callbackIsError ? 'text-error' : 'text-success-text'}`}
            >
              {callbackMessage}
            </p>
          )}
        </section>
      </div>

      {/* Fixed Bottom Compare Bar */}
      {selectedSlugs.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-light-card border-t border-light-border shadow-[0_-2px_12px_rgba(70,40,110,0.06)]">
          <div className="max-w-[920px] mx-auto px-md md:px-lg h-16 flex items-center justify-between gap-md">
            <span className="font-label text-label-lg text-light-on-surface tabular-nums">
              {selectedSlugs.length} selected (up to 3)
            </span>
            <button
              type="button"
              disabled={selectedSlugs.length < 2}
              onClick={scrollToCompare}
              className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              Compare side by side
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
