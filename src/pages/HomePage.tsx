import React, { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { FlowingContourBackdrop } from '../components/FlowingContourBackdrop';
import { FAQS, INSURERS, LEARN_ARTICLES, type LearnArticle } from '../data/plans';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onOpenArticle: (article: LearnArticle) => void;
}

export function HomePage({ onNavigate, onOpenArticle }: HomePageProps) {
  const [showMoreFaq, setShowMoreFaq] = useState(false);

  const visibleFaqs = showMoreFaq ? FAQS : FAQS.filter((f) => !f.extra);

  const handleLink = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    onNavigate(target);
  };

  return (
    <main className="flex-1">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-section-mobile md:py-section-desktop backdrop-lavender-wash">
        <FlowingContourBackdrop variant="hero" />
        <div className="relative z-10 max-w-[1120px] mx-auto px-md md:px-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-lg">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                Find a health plan that fits your family
              </h1>
              <p className="font-body text-body-lg text-light-muted max-w-prose text-pretty">
                Tell us who needs cover. See real plans, yearly prices and what to watch for. No
                sign-up, no phone number.
              </p>
              <div className="flex flex-wrap items-center gap-md">
                <a
                  href="/find-my-plan"
                  onClick={(e) => handleLink(e, '/find-my-plan')}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  Find my plan
                </a>
                <a
                  href="/check-my-policy"
                  onClick={(e) => handleLink(e, '/check-my-policy')}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-card text-light-on-surface border border-light-border font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  Check my current policy
                </a>
              </div>
              <ul className="flex flex-wrap items-center gap-x-lg gap-y-sm text-body-sm text-light-muted pt-xs">
                <li className="flex items-center gap-xs">
                  <Check className="w-4 h-4 text-success-text shrink-0" aria-hidden="true" />
                  <span>No commissions from insurers</span>
                </li>
                <li className="flex items-center gap-xs">
                  <Check className="w-4 h-4 text-success-text shrink-0" aria-hidden="true" />
                  <span>Prices before your phone number</span>
                </li>
                <li className="flex items-center gap-xs">
                  <Check className="w-4 h-4 text-success-text shrink-0" aria-hidden="true" />
                  <span>Takes about 2 minutes</span>
                </li>
              </ul>
            </div>

            {/* Right Side Visual: Styled Mock of Two Plan Cards */}
            <div className="lg:col-span-5 flex flex-col gap-md" aria-label="Sample plan results preview">
              <div
                onClick={() => onNavigate('/results')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate('/results');
                  }
                }}
                className="bg-light-primary-tint border border-light-primary rounded-lg p-md shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm cursor-pointer transition-transform duration-state-change hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                <div className="flex items-center justify-between gap-sm">
                  <span className="inline-block px-sm py-xs rounded-full bg-gold text-on-gold font-label text-label-sm">
                    Best fit for you
                  </span>
                  <span className="font-label text-label-sm text-light-on-primary-tint">Sample</span>
                </div>
                <div className="flex items-start justify-between gap-md">
                  <div>
                    <p className="font-title text-title-md text-light-on-primary-tint">
                      Optima Secure
                    </p>
                    <p className="text-body-sm text-light-on-primary-tint">HDFC ERGO</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-price text-price-lg text-light-on-primary-tint">₹18,340</p>
                    <p className="text-body-sm text-light-on-primary-tint">a year</p>
                  </div>
                </div>
                <p className="text-body-sm text-light-on-primary-tint">
                  Settles 97.37% of claims, one of the higher rates here.
                </p>
              </div>

              <div
                onClick={() => onNavigate('/results')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate('/results');
                  }
                }}
                className="bg-light-card border border-light-border rounded-lg p-md shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm cursor-pointer transition-transform duration-state-change hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                <div className="flex items-center justify-between gap-sm">
                  <span className="inline-block px-sm py-xs rounded-full bg-light-surface-subtle text-light-on-surface border border-light-border font-label text-label-sm">
                    Insurer-quoted
                  </span>
                  <span className="font-label text-label-sm text-light-muted">Sample</span>
                </div>
                <div className="flex items-start justify-between gap-md">
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">ReAssure 3.0</p>
                    <p className="text-body-sm text-light-muted">Niva Bupa</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-price text-price-lg text-light-on-surface">₹7,529</p>
                    <p className="text-body-sm text-light-muted">a year</p>
                  </div>
                </div>
                <p className="text-body-sm text-light-muted">
                  Cover refills after your first paid claim.
                </p>
              </div>
            </div>
          </div>

          {/* Quiet Trust Strip */}
          <div className="mt-xl pt-lg border-t border-light-border">
            <p className="text-body-sm text-light-muted">
              Built on published insurer rates and public claim settlement data
            </p>
          </div>
        </div>
      </section>

      {/* 2. How It Works (3 steps in a row) */}
      <section
        id="how-it-works"
        className="relative overflow-hidden py-section-mobile md:py-section-desktop backdrop-subtle-contour"
      >
        <FlowingContourBackdrop variant="band-alt" />
        <div className="relative z-10 max-w-[1120px] mx-auto px-md md:px-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface mb-xl">
            How it works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch">
            <article className="bg-light-card border border-light-border rounded-lg p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                1. Tell us who needs cover
              </h3>
              <p className="text-body-md text-light-muted">Add each person and their age.</p>
            </article>
            <article className="bg-light-card border border-light-border rounded-lg p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                2. See plans that fit
              </h3>
              <p className="text-body-md text-light-muted">
                Ranked by what matters to you, with yearly prices.
              </p>
            </article>
            <article className="bg-light-card border border-light-border rounded-lg p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                3. Compare or check your own policy
              </h3>
              <p className="text-body-md text-light-muted">
                Put plans side by side, or upload your policy to see if you are overpaying.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 3. Two Paths */}
      <section className="relative overflow-hidden py-section-mobile md:py-section-desktop backdrop-soft-surface">
        <FlowingContourBackdrop variant="band-light" />
        <div className="relative z-10 max-w-[1120px] mx-auto px-md md:px-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
            <article className="bg-light-card border border-light-border rounded-lg p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col justify-between gap-lg">
              <div className="flex flex-col gap-sm">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  🏠 I’m buying a policy
                </h2>
                <p className="text-body-lg text-light-muted">
                  See ranked plans and yearly prices for your family without entering your phone
                  number.
                </p>
              </div>
              <div>
                <a
                  href="/find-my-plan?mode=new"
                  onClick={(e) => handleLink(e, '/find-my-plan?mode=new')}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  Find my plan
                </a>
              </div>
            </article>

            <article className="bg-light-card border border-light-border rounded-lg p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col justify-between gap-lg">
              <div className="flex flex-col gap-sm">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  📄 I already have a policy
                </h2>
                <p className="text-body-lg text-light-muted">
                  Upload your policy schedule PDF or photo to check if you pay too much or have gaps.
                </p>
              </div>
              <div>
                <a
                  href="/check-my-policy"
                  onClick={(e) => handleLink(e, '/check-my-policy')}
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-card text-light-on-surface border border-light-border font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  Check my policy
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. What Makes Policy Lens Different (2x3 Grid) */}
      <section className="relative overflow-hidden py-section-mobile md:py-section-desktop backdrop-subtle-contour">
        <FlowingContourBackdrop variant="band-alt" />
        <div className="relative z-10 max-w-[1120px] mx-auto px-md md:px-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface mb-xl">
            What makes Policy Lens different
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
            <article className="bg-light-card border border-light-border rounded-md p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-light-on-surface">
                💸 Prices before your number
              </h3>
              <p className="text-body-md text-light-muted">
                See results first. Share contact details only if you want to talk to someone.
              </p>
            </article>
            <article className="bg-light-card border border-light-border rounded-md p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-light-on-surface">
                🧾 No commissions from insurers
              </h3>
              <p className="text-body-md text-light-muted">
                We are paid by neither insurer nor agent for ranking a plan higher.
              </p>
            </article>
            <article className="bg-light-card border border-light-border rounded-md p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-light-on-surface">
                👨‍👩‍👧 Priced for every person
              </h3>
              <p className="text-body-md text-light-muted">
                Each member’s age counts, not just the oldest.
              </p>
            </article>
            <article className="bg-light-card border border-light-border rounded-md p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-light-on-surface">
                🔍 Fine print, in plain words
              </h3>
              <p className="text-body-md text-light-muted">
                Waiting periods, co-pay and room-rent limits explained.
              </p>
            </article>
            <article className="bg-light-card border border-light-border rounded-md p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-light-on-surface">📄 Policy check</h3>
              <p className="text-body-md text-light-muted">
                Upload your schedule and learn if you pay too much or have gaps.
              </p>
            </article>
            <article className="bg-light-card border border-light-border rounded-md p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-sm">
              <h3 className="font-title text-title-md text-light-on-surface">
                📊 Claim track record
              </h3>
              <p className="text-body-md text-light-muted">
                Claim settlement ratios shown on every plan.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 5. Product Preview */}
      <section className="relative overflow-hidden py-section-mobile md:py-section-desktop bg-light-surface">
        <FlowingContourBackdrop variant="band-light" />
        <div className="relative z-10 max-w-[1120px] mx-auto px-md md:px-lg">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl items-start">
            <div className="flex flex-col gap-md">
              <div className="bg-light-card border border-light-border rounded-lg p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-md">
                <div className="flex items-center justify-between border-b border-light-border pb-sm">
                  <span className="font-label text-label-sm text-light-muted">
                    You 34, Spouse 32, Child 4 · Mumbai · ₹10 lakh
                  </span>
                  <a
                    href="/find-my-plan"
                    onClick={(e) => handleLink(e, '/find-my-plan')}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Change
                  </a>
                </div>
                <div className="bg-light-primary-tint border border-light-primary rounded-md p-md flex items-center justify-between gap-md">
                  <div>
                    <span className="inline-block px-sm py-xs rounded-full bg-gold text-on-gold font-label text-label-sm mb-xs">
                      Best fit for you
                    </span>
                    <p className="font-title text-title-md text-light-on-primary-tint">
                      Care Supreme
                    </p>
                    <p className="text-body-sm text-light-on-primary-tint">
                      Care Health · Claims settled 96.74%
                    </p>
                  </div>
                  <p className="font-price text-price-lg text-light-on-primary-tint tabular-nums">
                    ₹18,700
                  </p>
                </div>
                <div className="bg-light-surface border border-light-border rounded-md p-md flex items-center justify-between gap-md">
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">ReAssure 3.0</p>
                    <p className="text-body-sm text-light-muted">
                      Niva Bupa · Claims settled 92.39%
                    </p>
                  </div>
                  <p className="font-price text-price-lg text-light-on-surface tabular-nums">
                    ₹15,300
                  </p>
                </div>
              </div>
              <p className="font-label text-label-lg text-light-muted">See your best fit first</p>
            </div>

            <div className="flex flex-col gap-md">
              <div className="bg-light-card border border-light-border rounded-lg p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-border">
                      <th className="py-sm pr-md font-label text-label-sm text-light-muted">
                        Compare
                      </th>
                      <th className="py-sm px-md font-title text-title-md text-light-on-surface">
                        Care Supreme
                      </th>
                      <th className="py-sm pl-md font-title text-title-md text-light-on-surface">
                        ReAssure 3.0
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-border text-body-sm">
                    <tr>
                      <td className="py-sm pr-md text-light-muted">Price a year</td>
                      <td className="py-sm px-md text-light-on-surface tabular-nums font-medium">
                        ₹18,700
                      </td>
                      <td className="py-sm pl-md text-light-on-surface tabular-nums font-medium">
                        ₹15,300
                      </td>
                    </tr>
                    <tr>
                      <td className="py-sm pr-md text-light-muted">Claims settled</td>
                      <td className="py-sm px-md text-light-on-surface tabular-nums">96.74%</td>
                      <td className="py-sm pl-md text-light-on-surface tabular-nums">92.39%</td>
                    </tr>
                    <tr>
                      <td className="py-sm pr-md text-light-muted">Best for</td>
                      <td className="py-sm px-md text-light-on-surface">
                        Low price &amp; growing cover
                      </td>
                      <td className="py-sm pl-md text-light-on-surface">Cover that refills</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="font-label text-label-lg text-light-muted">Compare side by side</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Plans We Compare */}
      <section className="relative overflow-hidden py-section-mobile md:py-section-desktop backdrop-subtle-contour">
        <FlowingContourBackdrop variant="band-alt" />
        <div className="relative z-10 max-w-[1120px] mx-auto px-md md:px-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-md mb-lg">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Plans we compare
            </h2>
            <a
              href="/results"
              onClick={(e) => handleLink(e, '/results')}
              className="font-label text-label-lg text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              See all plans
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-sm">
            {INSURERS.map((insurer) => (
              <button
                key={insurer}
                type="button"
                onClick={() => onNavigate(`/results?insurer=${encodeURIComponent(insurer)}`)}
                className="min-h-[44px] px-md py-sm rounded-full bg-light-card border border-light-border font-label text-label-lg text-light-on-surface whitespace-nowrap shrink-0 transition-colors duration-state-change hover:border-light-primary hover:bg-light-primary-tint hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                {insurer}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Learn Before You Buy */}
      <section id="learn" className="relative overflow-hidden py-section-mobile md:py-section-desktop bg-light-surface">
        <FlowingContourBackdrop variant="band-light" />
        <div className="relative z-10 max-w-[1120px] mx-auto px-md md:px-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface mb-xl">
            Learn before you buy
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch">
            {LEARN_ARTICLES.slice(0, 3).map((article) => (
              <article
                key={article.id}
                onClick={() => onOpenArticle(article)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenArticle(article);
                  }
                }}
                className="bg-light-card border border-light-border rounded-md p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col justify-between gap-md cursor-pointer transition-colors duration-state-change hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface mb-sm">
                    {article.title}
                  </h3>
                  <p className="text-body-md text-light-muted">{article.summary}</p>
                </div>
                <p className="text-body-sm text-light-muted">{article.readTime}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. About Aldun */}
      <section id="about" className="relative overflow-hidden py-section-mobile md:py-section-desktop backdrop-subtle-contour">
        <FlowingContourBackdrop variant="band-alt" />
        <div className="relative z-10 max-w-[1120px] mx-auto px-md md:px-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
            <div className="lg:col-span-7 flex flex-col gap-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Why we built Policy Lens
              </h2>
              <p className="font-body text-body-lg text-light-on-surface max-w-prose">
                Buying health insurance usually starts with a form that asks for your number and
                ends with a call. You rarely see the fine print, and you can’t tell whether the plan
                on offer is the best one for you or the best one for the seller.
              </p>
              <p className="font-body text-body-lg text-light-on-surface max-w-prose">
                Policy Lens shows prices and plans first, explains the clauses that matter, and lets
                you check a policy you already own.
              </p>
              <p className="font-body text-body-lg text-light-muted max-w-prose">
                Policy Lens by ALDUN is an independent policy audit and advisory platform. We do not
                underwrite risk and we do not take commissions from insurers for how we rank plans.
              </p>
              <div className="pt-sm">
                <a
                  href="#footer"
                  className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-card text-light-on-surface border border-light-border font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change hover:bg-light-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
                >
                  About us
                </a>
              </div>
            </div>
            <div className="lg:col-span-5 bg-light-card border border-light-border rounded-lg p-lg shadow-[0_2px_12px_rgba(70,40,110,0.05)] flex flex-col gap-md">
              <div className="pb-md border-b border-light-border">
                <p className="font-title text-title-md text-light-on-surface">
                  Independent advisory platform
                </p>
                <p className="text-body-sm text-light-muted mt-xs">
                  No commissions from insurers for ranking plans.
                </p>
              </div>
              <div className="pb-md border-b border-light-border">
                <p className="font-title text-title-md text-light-on-surface">
                  We do not underwrite risk
                </p>
                <p className="text-body-sm text-light-muted mt-xs">
                  We help you compare and read policies clearly.
                </p>
              </div>
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Built on public regulatory disclosures
                </p>
                <p className="text-body-sm text-light-muted mt-xs">
                  Published insurer rates and FY 2025–26 claim settlement data.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FAQ Preview */}
      <section id="faq" className="relative overflow-hidden py-section-mobile md:py-section-desktop bg-light-surface">
        <FlowingContourBackdrop variant="band-light" />
        <div className="relative z-10 max-w-[720px] mx-auto px-md md:px-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface mb-xl">
            Common questions
          </h2>
          <div className="divide-y divide-light-border border-y border-light-border">
            {visibleFaqs.map((faq) => (
              <details key={faq.question} className="group py-md">
                <summary className="flex items-center justify-between gap-md cursor-pointer list-none min-h-[44px] font-title text-title-md text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm">
                  <span>{faq.question}</span>
                  <ChevronDown
                    className="w-5 h-5 text-light-muted shrink-0 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pt-sm pb-xs text-body-md text-light-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
          <div className="mt-lg">
            <button
              type="button"
              onClick={() => setShowMoreFaq((prev) => !prev)}
              className="font-label text-label-lg text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
            >
              {showMoreFaq ? 'Show fewer questions' : 'More questions'}
            </button>
          </div>
        </div>
      </section>

      {/* 10. Final Call to Action Band */}
      <section className="relative overflow-hidden py-section-mobile md:py-section-desktop backdrop-subtle-contour">
        <FlowingContourBackdrop variant="band-alt" />
        <div className="relative z-10 max-w-[720px] mx-auto px-md md:px-lg text-center flex flex-col items-center gap-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Ready to see plans for your family?
          </h2>
          <a
            href="/find-my-plan"
            onClick={(e) => handleLink(e, '/find-my-plan')}
            className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            Find my plan
          </a>
        </div>
      </section>
    </main>
  );
}
