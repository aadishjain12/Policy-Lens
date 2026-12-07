import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { LEARN_ARTICLES, type LearnArticle } from '../data/plans';

export type RoutePath = '/' | '/find-my-plan' | '/check-my-policy' | '/results';

interface LayoutProps {
  currentPath: RoutePath;
  onNavigate: (path: string) => void;
  activeArticle: LearnArticle | null;
  onOpenArticle: (article: LearnArticle | null) => void;
  children: React.ReactNode;
}

type InfoModalKey = 'contact' | 'privacy' | 'terms' | 'disclaimer' | null;

const INFO_CONTENT: Record<Exclude<InfoModalKey, null>, { title: string; paragraphs: string[] }> = {
  contact: {
    title: 'Contact Policy Lens by Aldun',
    paragraphs: [
      'Have a question about a plan comparison, insurer data, or policy schedule check? You can reach our advisory desk at care@aldun.in or request a callback from the Results page.',
      'We never share your contact details with insurers or third-party lead aggregators.',
    ],
  },
  privacy: {
    title: 'Privacy & Policy Uploads',
    paragraphs: [
      'You can browse ranked plans, yearly price estimates, and side-by-side comparisons without creating an account or entering a phone number.',
      'If you upload a policy schedule photo to check your existing cover, the image is read once to extract plan details and is not saved on our servers.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    paragraphs: [
      'Policy Lens by Aldun provides independent educational comparisons of retail Indian health insurance plans based on published rates and regulatory disclosures.',
      'Final eligibility, medical underwriting, waiting periods, and binding premiums are determined solely by the respective insurer at the time of proposal.',
    ],
  },
  disclaimer: {
    title: 'Advisory Disclaimer',
    paragraphs: [
      'Policy Lens by ALDUN is an independent advisory platform. It does not underwrite risk or sell insurance. Prices shown are indicative and scaled from published rates.',
      'Claim settlement ratios are insurer-level figures for FY 2025–26 as published by PolicyX. Always read the complete policy wording and Customer Information Sheet (CIS) before buying or porting a policy.',
    ],
  },
};

export function Layout({
  currentPath,
  onNavigate,
  activeArticle,
  onOpenArticle,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalKey>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        onOpenArticle(null);
        setInfoModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onOpenArticle]);

  const handleNavClick = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  const navLinkClass = (active: boolean) =>
    `font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 rounded-sm ${
      active ? 'text-light-primary' : 'text-light-on-surface hover:text-light-primary'
    }`;

  const mobileLinkClass = (active: boolean) =>
    `min-h-[44px] flex items-center font-label text-label-lg px-sm rounded transition-colors ${
      active
        ? 'text-light-primary bg-light-primary-tint'
        : 'text-light-on-surface hover:bg-light-surface-subtle'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-sm border-b border-light-border">
        <div className="max-w-[1120px] mx-auto px-md md:px-lg h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => handleNavClick(e, '/')}
            className="flex items-baseline gap-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 rounded-sm"
          >
            <span className="font-headline text-headline-sm text-light-on-surface tracking-tight">
              Policy Lens
            </span>
            <span className="font-body text-body-sm text-light-muted">by Aldun</span>
          </a>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-lg">
            <a
              href="/find-my-plan"
              aria-current={currentPath === '/find-my-plan' ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, '/find-my-plan')}
              className={navLinkClass(currentPath === '/find-my-plan')}
            >
              Find a plan
            </a>
            <a
              href="/results"
              aria-current={currentPath === '/results' ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, '/results')}
              className={navLinkClass(currentPath === '/results')}
            >
              Compare
            </a>
            <a
              href="/check-my-policy"
              aria-current={currentPath === '/check-my-policy' ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, '/check-my-policy')}
              className={navLinkClass(currentPath === '/check-my-policy')}
            >
              Check my policy
            </a>
            <a
              href="/#how-it-works"
              onClick={(e) => handleNavClick(e, '/#how-it-works')}
              className={navLinkClass(false)}
            >
              How it works
            </a>
            <a
              href="/#learn"
              onClick={(e) => handleNavClick(e, '/#learn')}
              className={navLinkClass(false)}
            >
              Learn
            </a>
            <a
              href="/#about"
              onClick={(e) => handleNavClick(e, '/#about')}
              className={navLinkClass(false)}
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-sm shrink-0">
            <a
              href="/find-my-plan"
              onClick={(e) => handleNavClick(e, '/find-my-plan')}
              className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              Find my plan
            </a>
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-sheet"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-[44px] h-[44px] rounded text-light-on-surface hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height White Sheet */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-sheet"
          className="fixed inset-0 z-50 bg-light-surface flex flex-col p-lg lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="flex items-center justify-between pb-md border-b border-light-border">
            <div className="flex items-baseline gap-sm">
              <span className="font-headline text-headline-sm text-light-on-surface">
                Policy Lens
              </span>
              <span className="text-body-sm text-light-muted">by Aldun</span>
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center justify-center w-[44px] h-[44px] rounded text-light-on-surface hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          <nav className="flex flex-col gap-sm py-lg flex-1">
            <a
              href="/find-my-plan"
              onClick={(e) => handleNavClick(e, '/find-my-plan')}
              className={mobileLinkClass(currentPath === '/find-my-plan')}
            >
              Find a plan
            </a>
            <a
              href="/results"
              onClick={(e) => handleNavClick(e, '/results')}
              className={mobileLinkClass(currentPath === '/results')}
            >
              Compare
            </a>
            <a
              href="/check-my-policy"
              onClick={(e) => handleNavClick(e, '/check-my-policy')}
              className={mobileLinkClass(currentPath === '/check-my-policy')}
            >
              Check my policy
            </a>
            <a
              href="/#how-it-works"
              onClick={(e) => handleNavClick(e, '/#how-it-works')}
              className={mobileLinkClass(false)}
            >
              How it works
            </a>
            <a
              href="/#learn"
              onClick={(e) => handleNavClick(e, '/#learn')}
              className={mobileLinkClass(false)}
            >
              Learn
            </a>
            <a
              href="/#about"
              onClick={(e) => handleNavClick(e, '/#about')}
              className={mobileLinkClass(false)}
            >
              About
            </a>
          </nav>
          <a
            href="/find-my-plan"
            onClick={(e) => handleNavClick(e, '/find-my-plan')}
            className="inline-flex items-center justify-center min-h-[44px] w-full px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg"
          >
            Find my plan
          </a>
        </div>
      )}

      {children}

      {/* Shared Footer */}
      <footer id="footer" className="bg-light-surface border-t border-light-border py-xl">
        <div className="max-w-[1120px] mx-auto px-md md:px-lg">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-xl pb-xl border-b border-light-border">
            <div className="md:col-span-4 flex flex-col gap-sm">
              <div className="flex items-baseline gap-sm">
                <span className="font-headline text-headline-sm text-light-on-surface">
                  Policy Lens
                </span>
                <span className="text-body-sm text-light-muted">by Aldun</span>
              </div>
              <p className="text-body-sm text-light-muted">
                Independent health insurance finder, comparer and policy checker for India.
              </p>
            </div>
            <div className="md:col-span-2 flex flex-col gap-sm">
              <h3 className="font-label text-label-lg text-light-on-surface">Product</h3>
              <a
                href="/find-my-plan"
                onClick={(e) => handleNavClick(e, '/find-my-plan')}
                className="text-body-sm text-light-muted hover:text-light-primary"
              >
                Find a plan
              </a>
              <a
                href="/results"
                onClick={(e) => handleNavClick(e, '/results')}
                className="text-body-sm text-light-muted hover:text-light-primary"
              >
                Compare
              </a>
              <a
                href="/check-my-policy"
                onClick={(e) => handleNavClick(e, '/check-my-policy')}
                className="text-body-sm text-light-muted hover:text-light-primary"
              >
                Check my policy
              </a>
              <a
                href="/results"
                onClick={(e) => handleNavClick(e, '/results')}
                className="text-body-sm text-light-muted hover:text-light-primary"
              >
                Plans
              </a>
            </div>
            <div className="md:col-span-2 flex flex-col gap-sm">
              <h3 className="font-label text-label-lg text-light-on-surface">Company</h3>
              <a
                href="/#about"
                onClick={(e) => handleNavClick(e, '/#about')}
                className="text-body-sm text-light-muted hover:text-light-primary"
              >
                About
              </a>
              <a
                href="/#how-it-works"
                onClick={(e) => handleNavClick(e, '/#how-it-works')}
                className="text-body-sm text-light-muted hover:text-light-primary"
              >
                How it works
              </a>
              <button
                type="button"
                onClick={() => setInfoModal('contact')}
                className="text-left text-body-sm text-light-muted hover:text-light-primary cursor-pointer"
              >
                Contact
              </button>
            </div>
            <div className="md:col-span-2 flex flex-col gap-sm">
              <h3 className="font-label text-label-lg text-light-on-surface">Learn</h3>
              <button
                type="button"
                onClick={() => onOpenArticle(LEARN_ARTICLES[0])}
                className="text-left text-body-sm text-light-muted hover:text-light-primary cursor-pointer"
              >
                How much cover?
              </button>
              <button
                type="button"
                onClick={() => onOpenArticle(LEARN_ARTICLES[1])}
                className="text-left text-body-sm text-light-muted hover:text-light-primary cursor-pointer"
              >
                Waiting periods &amp; co-pay
              </button>
              <button
                type="button"
                onClick={() => onOpenArticle(LEARN_ARTICLES[2])}
                className="text-left text-body-sm text-light-muted hover:text-light-primary cursor-pointer"
              >
                Individual vs floater
              </button>
              <button
                type="button"
                onClick={() => onOpenArticle(LEARN_ARTICLES[3])}
                className="text-left text-body-sm text-light-muted hover:text-light-primary cursor-pointer"
              >
                Reading a schedule
              </button>
            </div>
            <div className="md:col-span-2 flex flex-col gap-sm">
              <h3 className="font-label text-label-lg text-light-on-surface">Legal</h3>
              <button
                type="button"
                onClick={() => setInfoModal('privacy')}
                className="text-left text-body-sm text-light-muted hover:text-light-primary cursor-pointer"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => setInfoModal('terms')}
                className="text-left text-body-sm text-light-muted hover:text-light-primary cursor-pointer"
              >
                Terms
              </button>
              <button
                type="button"
                onClick={() => setInfoModal('disclaimer')}
                className="text-left text-body-sm text-light-muted hover:text-light-primary cursor-pointer"
              >
                Disclaimer
              </button>
            </div>
          </div>
          <div className="pt-lg flex flex-col gap-sm text-body-sm text-light-muted">
            <p>© 2026 ALDUN Advisory Technologies Ltd. All rights reserved.</p>
            <p>
              Policy Lens by ALDUN is an independent advisory platform. It does not underwrite risk or
              sell insurance. Prices shown are indicative. Always read the policy wording before you
              buy.
            </p>
          </div>
        </div>
      </footer>

      {/* Learn Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/40 backdrop-blur-[2px] flex items-center justify-center p-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          onClick={() => onOpenArticle(null)}
        >
          <div
            className="bg-light-card border border-light-border rounded-lg max-w-[640px] w-full max-h-[85vh] overflow-y-auto p-lg md:p-xl shadow-[0_8px_30px_rgba(45,27,74,0.14)] flex flex-col gap-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-md pb-md border-b border-light-border">
              <div>
                <p className="text-body-sm text-light-muted mb-xs">{activeArticle.readTime}</p>
                <h2
                  id="article-modal-title"
                  className="font-headline text-headline-sm md:text-headline-md text-light-on-surface"
                >
                  {activeArticle.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close guide"
                onClick={() => onOpenArticle(null)}
                className="inline-flex items-center justify-center w-[44px] h-[44px] rounded text-light-muted hover:bg-light-surface-subtle hover:text-light-on-surface shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-body-lg text-light-muted">{activeArticle.summary}</p>
            <div className="flex flex-col gap-md">
              {activeArticle.sections.map((sec) => (
                <div key={sec.heading} className="flex flex-col gap-xs">
                  <h3 className="font-title text-title-md text-light-on-surface">{sec.heading}</h3>
                  <p className="text-body-md text-light-on-surface/90">{sec.body}</p>
                </div>
              ))}
            </div>
            <div className="pt-md border-t border-light-border flex flex-wrap items-center justify-between gap-md">
              <button
                type="button"
                onClick={() => {
                  onOpenArticle(null);
                  onNavigate('/find-my-plan');
                }}
                className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
              >
                Find my plan
              </button>
              <button
                type="button"
                onClick={() => onOpenArticle(null)}
                className="inline-flex items-center justify-center min-h-[44px] px-md py-sm rounded border border-light-border font-label text-label-lg text-light-on-surface hover:bg-light-surface-subtle"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Legal / Contact Info Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/40 backdrop-blur-[2px] flex items-center justify-center p-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-modal-title"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="bg-light-card border border-light-border rounded-lg max-w-[520px] w-full p-lg md:p-xl shadow-[0_8px_30px_rgba(45,27,74,0.14)] flex flex-col gap-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-md pb-sm border-b border-light-border">
              <h2 id="info-modal-title" className="font-headline text-headline-sm text-light-on-surface">
                {INFO_CONTENT[infoModal].title}
              </h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setInfoModal(null)}
                className="inline-flex items-center justify-center w-[44px] h-[44px] rounded text-light-muted hover:bg-light-surface-subtle hover:text-light-on-surface shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-sm">
              {INFO_CONTENT[infoModal].paragraphs.map((p, idx) => (
                <p key={idx} className="text-body-md text-light-on-surface/90">
                  {p}
                </p>
              ))}
            </div>
            <div className="pt-sm flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
