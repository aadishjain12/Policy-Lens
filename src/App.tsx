/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Layout, type RoutePath } from './components/Layout';
import type { LearnArticle, PolicyAnalysisResult } from './data/plans';
import { CheckMyPolicyPage } from './pages/CheckMyPolicyPage';
import { FindMyPlanPage } from './pages/FindMyPlanPage';
import { HomePage } from './pages/HomePage';
import { ResultsComparePage } from './pages/ResultsComparePage';

function normalizeRoute(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/find-my-plan') return '/find-my-plan';
  if (clean === '/check-my-policy') return '/check-my-policy';
  if (clean === '/results') return '/results';
  return '/';
}

const TITLES: Record<RoutePath, string> = {
  '/': 'Policy Lens by Aldun — Health insurance finder, comparer & policy checker',
  '/find-my-plan': 'Find my plan — Policy Lens by Aldun',
  '/check-my-policy': 'Check my policy — Policy Lens by Aldun',
  '/results': 'Results & Compare — Policy Lens by Aldun',
};

export default function App() {
  const [locationState, setLocationState] = useState<{ path: RoutePath; search: string }>(() => ({
    path: normalizeRoute(window.location.pathname),
    search: window.location.search,
  }));
  const [activeArticle, setActiveArticle] = useState<LearnArticle | null>(null);
  const [auditDetails, setAuditDetails] = useState<PolicyAnalysisResult | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        path: normalizeRoute(window.location.pathname),
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title = TITLES[locationState.path];
  }, [locationState.path]);

  const navigate = useCallback(
    (target: string, newAuditDetails?: PolicyAnalysisResult | null) => {
      if (newAuditDetails !== undefined) {
        setAuditDetails(newAuditDetails);
      } else if (!target.startsWith('/results')) {
        setAuditDetails(null);
      }

      const url = new URL(target, window.location.origin);
      const nextPath = normalizeRoute(url.pathname);
      const nextSearch = url.search;
      const hash = url.hash;

      window.history.pushState({}, '', `${nextPath}${nextSearch}${hash}`);
      setLocationState({ path: nextPath, search: nextSearch });

      if (hash) {
        requestAnimationFrame(() => {
          const el = document.getElementById(hash.slice(1));
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    []
  );

  const wizardInitialMode =
    new URLSearchParams(locationState.search).get('mode') === 'own' ? 'own' : 'new';

  return (
    <Layout
      currentPath={locationState.path}
      onNavigate={(p) => navigate(p)}
      activeArticle={activeArticle}
      onOpenArticle={setActiveArticle}
    >
      {locationState.path === '/' && (
        <HomePage
          onNavigate={(p) => navigate(p)}
          onOpenArticle={(article) => setActiveArticle(article)}
        />
      )}
      {locationState.path === '/find-my-plan' && (
        <FindMyPlanPage
          initialMode={wizardInitialMode}
          onSubmitToResults={(query, extracted) =>
            navigate(`/results?${query}`, extracted ?? null)
          }
        />
      )}
      {locationState.path === '/check-my-policy' && (
        <CheckMyPolicyPage
          onNavigate={(path, extracted) => navigate(path, extracted)}
        />
      )}
      {locationState.path === '/results' && (
        <ResultsComparePage
          search={locationState.search}
          auditDetails={auditDetails}
          onNavigate={(p) => navigate(p)}
        />
      )}
    </Layout>
  );
}
