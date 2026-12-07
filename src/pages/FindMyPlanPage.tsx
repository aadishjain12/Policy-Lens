import { useEffect, useState } from 'react';
import { FlowingContourBackdrop } from '../components/FlowingContourBackdrop';
import { PolicyUploadPanel } from '../components/PolicyUploadPanel';
import { CITIES, COVER_LABELS, NEEDS, type NeedId, type PolicyAnalysisResult } from '../data/plans';

type MemberRole = 'you' | 'spouse' | 'child' | 'father' | 'mother';

interface FamilyMember {
  id: string;
  role: MemberRole;
  emoji: string;
  label: string;
  age: string;
  isAdult: boolean;
  removable: boolean;
}

interface FindMyPlanPageProps {
  initialMode: 'new' | 'own';
  onSubmitToResults: (query: string, auditDetails?: PolicyAnalysisResult | null) => void;
}

const ROLE_META: Record<
  Exclude<MemberRole, 'you'>,
  { emoji: string; label: string; isAdult: boolean }
> = {
  spouse: { emoji: '💑', label: 'Spouse', isAdult: true },
  child: { emoji: '👶', label: 'Child', isAdult: false },
  father: { emoji: '👴', label: 'Father', isAdult: true },
  mother: { emoji: '👵', label: 'Mother', isAdult: true },
};

export function FindMyPlanPage({ initialMode, onSubmitToResults }: FindMyPlanPageProps) {
  const [mode, setMode] = useState<'new' | 'own'>(initialMode);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [members, setMembers] = useState<FamilyMember[]>([
    { id: 'you', role: 'you', emoji: '🧑', label: 'You', age: '34', isAdult: true, removable: false },
    { id: 'spouse', role: 'spouse', emoji: '💑', label: 'Spouse', age: '32', isAdult: true, removable: true },
    { id: 'child-1', role: 'child', emoji: '👶', label: 'Child', age: '4', isAdult: false, removable: true },
  ]);
  const [city, setCity] = useState<string>('Mumbai');
  const [anotherCityText, setAnotherCityText] = useState<string>('');
  const [need, setNeed] = useState<NeedId>('claims');
  const [coverIdx, setCoverIdx] = useState<number>(1);
  const [manualPremium, setManualPremium] = useState<string>('28500');

  const [policyError, setPolicyError] = useState<string>('');
  const [agesError, setAgesError] = useState<string>('');
  const [cityError, setCityError] = useState<string>('');

  const [uploading, setUploading] = useState<boolean>(false);
  const [extractedAudit, setExtractedAudit] = useState<PolicyAnalysisResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setStep(1);
    setPolicyError('');
    setAgesError('');
    setCityError('');
  }, [initialMode]);

  const handleModeSwitch = (nextMode: 'new' | 'own') => {
    setMode(nextMode);
    setStep(1);
    setPolicyError('');
    setAgesError('');
    setCityError('');
  };

  const roleCounts = members.reduce<Record<string, number>>((acc, m) => {
    acc[m.role] = (acc[m.role] || 0) + 1;
    return acc;
  }, {});

  const addMember = (role: Exclude<MemberRole, 'you'>) => {
    const meta = ROLE_META[role];
    setMembers((prev) => [
      ...prev,
      {
        id: `${role}-${Date.now()}`,
        role,
        emoji: meta.emoji,
        label: meta.label,
        age: '',
        isAdult: meta.isAdult,
        removable: true,
      },
    ]);
    setAgesError('');
  };

  const setJustMePreset = () => {
    setMembers((prev) => {
      const you = prev.find((m) => m.role === 'you') || {
        id: 'you',
        role: 'you' as const,
        emoji: '🧑',
        label: 'You',
        age: '30',
        isAdult: true,
        removable: false,
      };
      return [you];
    });
    setAgesError('');
  };

  const updateMemberAge = (id: string, age: string) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, age } : m)));
  };

  const removeMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const validateMembers = (): boolean => {
    for (const m of members) {
      const ageNum = Number(m.age);
      if (m.age === '' || Number.isNaN(ageNum)) {
        setAgesError(
          `Enter a valid age for ${m.label.toLowerCase()} (${m.isAdult ? '18–99' : '0–30'}).`
        );
        return false;
      }
      if (m.isAdult && (ageNum < 18 || ageNum > 99)) {
        setAgesError(`Enter a valid age for ${m.label.toLowerCase()} (18–99).`);
        return false;
      }
      if (!m.isAdult && (ageNum < 0 || ageNum > 30)) {
        setAgesError(`Enter a valid age for ${m.label.toLowerCase()} (0–30).`);
        return false;
      }
    }
    setAgesError('');
    return true;
  };

  const validatePolicyStep = (): boolean => {
    const premiumNum = Number(manualPremium);
    if (!extractedAudit && (manualPremium.trim() === '' || Number.isNaN(premiumNum) || premiumNum <= 0)) {
      setPolicyError('Upload a policy schedule, load a sample, or enter what you pay each year.');
      return false;
    }
    setPolicyError('');
    return true;
  };

  const validateCity = (): boolean => {
    if (city === '📌 Another city') {
      const val = anotherCityText.trim();
      const validPin = /^\d{6}$/.test(val);
      const validCity = /^[A-Za-z\s.\-]{3,40}$/.test(val);
      if (!validPin && !validCity) {
        setCityError('Enter a 6-digit pincode or a city name.');
        return false;
      }
    }
    setCityError('');
    return true;
  };

  const handleSubmit = (overrideNeed?: NeedId) => {
    const adults = members.filter((m) => m.isAdult).map((m) => Number(m.age) || 34);
    const children = members.filter((m) => !m.isAdult).length;
    const cityParam = city === '📌 Another city' ? 'Another city' : city;
    const params = new URLSearchParams({
      mode,
      adults: adults.join(','),
      children: String(children),
      city: cityParam,
      need: overrideNeed ?? (mode === 'own' ? 'cost' : need),
      cover: String(coverIdx),
      pay: mode === 'own' ? manualPremium.trim() || '24000' : '',
    });
    onSubmitToResults(params.toString(), mode === 'own' ? extractedAudit : null);
  };

  const showPolicyStep = mode === 'own' && step === 1;
  const showAgesStep = (mode === 'new' && step === 1) || (mode === 'own' && step === 2);
  const showCityStep = mode === 'new' && step === 2;
  const showPriorityStep = (mode === 'new' && step === 3) || (mode === 'own' && step === 3);

  return (
    <main className="relative overflow-hidden flex-1 py-section-mobile md:py-section-desktop backdrop-subtle-contour">
      <FlowingContourBackdrop variant="page" />
      <div className="relative z-10 max-w-[640px] mx-auto px-md">
        {/* Mode Choice */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-sm mb-lg"
          role="group"
          aria-label="Choose your starting point"
        >
          <button
            type="button"
            aria-pressed={mode === 'new'}
            onClick={() => handleModeSwitch('new')}
            className={
              mode === 'new'
                ? 'min-h-[44px] p-md rounded-md border border-light-primary bg-light-primary-tint text-light-on-primary-tint font-label text-label-lg text-left flex items-center gap-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2'
                : 'min-h-[44px] p-md rounded-md border border-light-border bg-light-card text-light-on-surface font-label text-label-lg text-left flex items-center gap-sm transition-colors duration-state-change hover:bg-light-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2'
            }
          >
            <span aria-hidden="true">🏠</span>
            <span>I’m buying a policy</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === 'own'}
            onClick={() => handleModeSwitch('own')}
            className={
              mode === 'own'
                ? 'min-h-[44px] p-md rounded-md border border-light-primary bg-light-primary-tint text-light-on-primary-tint font-label text-label-lg text-left flex items-center gap-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2'
                : 'min-h-[44px] p-md rounded-md border border-light-border bg-light-card text-light-on-surface font-label text-label-lg text-left flex items-center gap-sm transition-colors duration-state-change hover:bg-light-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2'
            }
          >
            <span aria-hidden="true">📄</span>
            <span>I already have a policy</span>
          </button>
        </div>

        {/* Wizard Card */}
        <section className="bg-light-card border border-light-border rounded-lg p-lg md:p-xl shadow-[0_2px_12px_rgba(70,40,110,0.05)]">
          {/* 3-Segment Progress Bar */}
          <div className="mb-lg" aria-label="Progress">
            <div className="flex items-center justify-between text-body-sm text-light-muted mb-sm">
              <span className="tabular-nums">Step {step} of 3</span>
              <span className="text-body-sm text-light-muted">
                {mode === 'own'
                  ? step === 1
                    ? 'Your current policy'
                    : step === 2
                      ? 'Who is covered'
                      : 'City & priority'
                  : step === 1
                    ? 'Who needs cover'
                    : step === 2
                      ? 'Where you live'
                      : 'What matters most'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-xs">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-colors ${
                    i <= step ? 'bg-light-primary' : 'bg-light-border'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* OWN POLICY STEP 1: Upload / Sample / Enter Current Policy */}
          {showPolicyStep && (
            <div key="own-step-1" className="step-fade flex flex-col gap-lg">
              <div>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface mb-xs">
                  📄 Check your current policy
                </h1>
                <p className="text-body-lg text-light-muted">
                  Upload your policy schedule PDF or photo to see if it’s good value or if better
                  plans exist for you.
                </p>
              </div>

              <PolicyUploadPanel
                manualPay={manualPremium}
                onChangeManualPay={(val) => {
                  setManualPremium(val);
                  setPolicyError('');
                }}
                manualCoverIdx={coverIdx}
                onChangeManualCoverIdx={setCoverIdx}
                extractedAudit={extractedAudit}
                onChangeExtractedAudit={(audit) => {
                  setExtractedAudit(audit);
                  setPolicyError('');
                }}
                uploading={uploading}
                onChangeUploading={setUploading}
              />

              {policyError && (
                <div role="alert" aria-live="polite" className="text-body-sm text-error">
                  {policyError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-md pt-sm">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    if (validatePolicyStep()) {
                      handleSubmit('cost');
                    }
                  }}
                  className="font-label text-label-lg text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
                >
                  Skip ages &amp; compare now
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    if (validatePolicyStep()) {
                      setStep(2);
                    }
                  }}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  {uploading ? 'Reading your policy…' : 'Continue to ages'}
                </button>
              </div>
            </div>
          )}

          {/* WHO NEEDS COVER (New Step 1 or Own Step 2) */}
          {showAgesStep && (
            <div key={`ages-${mode}`} className="step-fade flex flex-col gap-lg">
              <div className="flex flex-wrap items-start justify-between gap-sm">
                <div>
                  <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface mb-xs">
                    {members.length === 1 ? '🧑 Who needs cover?' : '👨‍👩‍👧 Who needs cover?'}
                  </h1>
                  <p className="text-body-lg text-light-muted">
                    {mode === 'own'
                      ? 'Confirm who is covered on your policy so we can price exact alternatives.'
                      : 'Add everyone and their age. Each person’s age sets the price.'}
                  </p>
                </div>
                {members.length > 1 && (
                  <button
                    type="button"
                    onClick={setJustMePreset}
                    className="min-h-[36px] px-sm py-xs rounded border border-light-border bg-light-surface text-body-sm font-medium text-light-primary hover:bg-light-primary-tint hover:border-light-primary transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    Just me
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-sm">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-md p-sm px-md rounded border border-light-border bg-light-surface"
                  >
                    <div className="flex items-center gap-sm">
                      <span aria-hidden="true">{m.emoji}</span>
                      <span className="font-label text-label-lg text-light-on-surface">
                        {m.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-sm">
                      <label className="sr-only" htmlFor={`age-${m.id}`}>
                        {m.label} age
                      </label>
                      <input
                        id={`age-${m.id}`}
                        type="number"
                        inputMode="numeric"
                        aria-label={`${m.label} age`}
                        min={m.isAdult ? 18 : 0}
                        max={m.isAdult ? 99 : 30}
                        value={m.age}
                        placeholder="Age"
                        onChange={(e) => updateMemberAge(m.id, e.target.value)}
                        className="w-20 min-h-[44px] px-sm rounded border border-light-border bg-light-card text-light-on-surface text-body-lg text-center tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
                      />
                      {m.removable ? (
                        <button
                          type="button"
                          aria-label={`Remove ${m.label}`}
                          onClick={() => removeMember(m.id)}
                          className="inline-flex items-center justify-center w-[44px] h-[44px] rounded-full text-light-muted hover:bg-light-surface-subtle hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                        >
                          ✕
                        </button>
                      ) : (
                        <div className="w-[44px]" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <p className="font-label text-label-sm text-light-muted mb-sm">Add a member</p>
                <div className="flex flex-wrap gap-sm">
                  {(
                    [
                      { role: 'spouse', max: 1 },
                      { role: 'child', max: 4 },
                      { role: 'father', max: 1 },
                      { role: 'mother', max: 1 },
                    ] as const
                  ).map(({ role, max }) => {
                    const meta = ROLE_META[role];
                    const disabled = (roleCounts[role] || 0) >= max;
                    return (
                      <button
                        key={role}
                        type="button"
                        disabled={disabled}
                        onClick={() => addMember(role)}
                        className="inline-flex items-center gap-xs min-h-[44px] px-md py-sm rounded-full bg-light-card border border-light-border font-label text-label-lg text-light-on-surface whitespace-nowrap shrink-0 hover:bg-light-surface-subtle disabled:bg-light-surface-subtle disabled:text-light-muted disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <span aria-hidden="true">{meta.emoji}</span>
                        <span>{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-body-sm text-light-muted">
                Tip: parents are often cheaper on their own policy.
              </p>

              {agesError && (
                <div role="alert" aria-live="polite" className="text-body-sm text-error">
                  {agesError}
                </div>
              )}

              <div
                className={`flex items-center gap-md pt-sm ${
                  mode === 'own' ? 'justify-between' : 'justify-end'
                }`}
              >
                {mode === 'own' && (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-card text-light-on-surface border border-light-border font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (validateMembers()) {
                      setStep(mode === 'own' ? 3 : 2);
                    }
                  }}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* NEW POLICY STEP 2: Where do you live? */}
          {showCityStep && (
            <div key="new-step-2" className="step-fade flex flex-col gap-lg">
              <div>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface mb-xs">
                  📍 Where do you live?
                </h1>
                <p className="text-body-lg text-light-muted">
                  Prices follow where you live, not where you get treated.
                </p>
              </div>

              <div className="flex flex-wrap gap-sm" role="group" aria-label="Select your city">
                {CITIES.map((c) => {
                  const selected = city === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setCity(c);
                        setCityError('');
                      }}
                      className={
                        selected
                          ? 'min-h-[44px] px-md py-sm rounded-full bg-light-primary-tint text-light-primary border border-light-primary font-label text-label-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                          : 'min-h-[44px] px-md py-sm rounded-full bg-light-card text-light-on-surface border border-light-border font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                      }
                    >
                      {c}
                    </button>
                  );
                })}
              </div>

              {city === '📌 Another city' && (
                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="another-city-input"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    Your pincode or city
                  </label>
                  <input
                    id="another-city-input"
                    type="text"
                    value={anotherCityText}
                    onChange={(e) => setAnotherCityText(e.target.value)}
                    placeholder="6-digit pincode, e.g. 311001, or city name"
                    className="min-h-[44px] px-md py-sm rounded border border-light-border bg-light-card text-light-on-surface text-body-lg placeholder:text-light-muted focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
                  />
                </div>
              )}

              {cityError && (
                <div role="alert" aria-live="polite" className="text-body-sm text-error">
                  {cityError}
                </div>
              )}

              <div className="flex items-center justify-between gap-md pt-sm">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-card text-light-on-surface border border-light-border font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateCity()) {
                      setStep(3);
                    }
                  }}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: What matters most? (+ City selector if mode === 'own') */}
          {showPriorityStep && (
            <div key={`step-3-${mode}`} className="step-fade flex flex-col gap-lg">
              {mode === 'own' && (
                <div className="flex flex-col gap-sm pb-md border-b border-light-border">
                  <p className="font-label text-label-lg text-light-on-surface">
                    📍 Where do you live?
                  </p>
                  <div className="flex flex-wrap gap-sm" role="group" aria-label="Select your city">
                    {CITIES.map((c) => {
                      const selected = city === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setCity(c);
                            setCityError('');
                          }}
                          className={
                            selected
                              ? 'min-h-[40px] px-md py-xs rounded-full bg-light-primary-tint text-light-primary border border-light-primary font-label text-label-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                              : 'min-h-[40px] px-md py-xs rounded-full bg-light-card text-light-on-surface border border-light-border font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                          }
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                  {city === '📌 Another city' && (
                    <input
                      type="text"
                      value={anotherCityText}
                      onChange={(e) => setAnotherCityText(e.target.value)}
                      placeholder="6-digit pincode, e.g. 311001, or city name"
                      className="min-h-[44px] px-md py-sm rounded border border-light-border bg-light-card text-light-on-surface text-body-md placeholder:text-light-muted focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
                    />
                  )}
                  {cityError && (
                    <div role="alert" aria-live="polite" className="text-body-sm text-error">
                      {cityError}
                    </div>
                  )}
                </div>
              )}

              <div>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface mb-xs">
                  🎯 What matters most?
                </h1>
                <p className="text-body-lg text-light-muted">
                  We’ll put the plans that fit this first.
                </p>
              </div>

              <div className="flex flex-wrap gap-sm" role="group" aria-label="What matters most">
                {NEEDS.map((n) => {
                  const selected = need === n.id;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setNeed(n.id)}
                      className={
                        selected
                          ? 'min-h-[44px] px-md py-sm rounded-full bg-light-primary-tint text-light-primary border border-light-primary font-label text-label-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                          : 'min-h-[44px] px-md py-sm rounded-full bg-light-card text-light-on-surface border border-light-border font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                      }
                    >
                      {n.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-sm">
                <p className="font-label text-label-lg text-light-on-surface">
                  🏥 {mode === 'own' ? 'Cover amount to compare against' : 'How much cover?'}
                </p>
                <div className="flex flex-wrap gap-sm" role="group" aria-label="Cover amount">
                  {COVER_LABELS.map((c, idx) => {
                    const selected = coverIdx === idx;
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setCoverIdx(idx)}
                        className={
                          selected
                            ? 'min-h-[44px] px-md py-sm rounded-full bg-light-primary-tint text-light-primary border border-light-primary font-label text-label-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                            : 'min-h-[44px] px-md py-sm rounded-full bg-light-card text-light-on-surface border border-light-border font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
                        }
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
                <p className="text-body-sm text-light-muted">
                  ₹10 lakh is a common starting point for a{' '}
                  {members.length === 1 ? 'solo buyer' : 'family'}.
                </p>
              </div>

              <div className="flex items-center justify-between gap-md pt-sm">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-card text-light-on-surface border border-light-border font-label text-label-lg whitespace-nowrap shrink-0 hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    if (mode === 'own' && !validateCity()) return;
                    handleSubmit(need);
                  }}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  {mode === 'own' ? 'Compare my policy' : 'Show my plans'}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Trust Line under card */}
        <p className="mt-md text-center text-body-sm text-light-muted">
          ✓ Free &nbsp; ✓ No calls or spam &nbsp; ✓ Nothing saved
        </p>
      </div>
    </main>
  );
}
