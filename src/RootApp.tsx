import { useCallback, useEffect, useState } from 'react';
import App from './App.tsx';
import { SmhCampaignLandingPage } from './components/smh/SmhCampaignLandingPage.tsx';
import { SmhLandingPage } from './components/smh/SmhLandingPage.tsx';
import { buildPreviewUrl, parseRouteState, type SmhRouteState } from './utils/smhSite';

function readCurrentRoute(): SmhRouteState {
  if (typeof window === 'undefined') {
    return parseRouteState('/', '', '');
  }
  return parseRouteState(window.location.pathname, window.location.search, window.location.hash);
}

export default function RootApp() {
  const [route, setRoute] = useState<SmhRouteState>(() => readCurrentRoute());

  useEffect(() => {
    const handlePop = () => {
      setRoute(readCurrentRoute());
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigateTo = useCallback((url: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', url);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setRoute(readCurrentRoute());
  }, []);

  const handleBackToSite = useCallback(() => {
    navigateTo('/');
  }, [navigateTo]);

  const handleSwitchMode = useCallback(
    (mode: 'full' | 'campaign', hash = '', appTab?: 'menu' | 'offers') => {
      const liveRoute = readCurrentRoute();
      let nextTheme = liveRoute.theme || undefined;
      if (mode === 'full' && liveRoute.appearance === 'light' && !nextTheme) {
        const primarySpec = liveRoute.specialties[0];
        if (liveRoute.sample === 'seafood' || primarySpec === 'seafood') {
          nextTheme = 'alex-sea';
        } else if (
          liveRoute.sample === 'cafe' ||
          primarySpec === 'cafe' ||
          primarySpec === 'gelato'
        ) {
          nextTheme = 'light-cafe';
        } else {
          nextTheme = 'minimal-clean';
        }
      }
      const nextUrl = buildPreviewUrl({
        sample: liveRoute.sample,
        specialties: liveRoute.specialties.length > 0 ? liveRoute.specialties : undefined,
        venue: liveRoute.venue,
        tier: liveRoute.tier || undefined,
        theme: nextTheme,
        brand: liveRoute.brand || undefined,
        mode,
        appTab: mode === 'campaign' ? appTab : undefined,
        appearance: liveRoute.appearance,
      });
      navigateTo(`${nextUrl}${hash}`);
    },
    [navigateTo]
  );

  if (route.view === 'preview' && route.pageMode === 'campaign') {
    return (
      <SmhCampaignLandingPage
        route={route}
        onBackToSite={handleBackToSite}
        onSwitchToFull={() => handleSwitchMode('full')}
        onSwitchToFullMenu={() => handleSwitchMode('full', '#menu')}
      />
    );
  }

  if (route.view === 'preview') {
    const previewKey = `${route.sample}-${route.tier || 'default'}-${route.theme || route.appearance}-${route.startChallenge ? 'c' : 'n'}-${route.brand || 'nobrand'}-${route.openHub ? route.hubRole : 'nohub'}`;
    return (
      <App
        key={previewKey}
        tierContext={route.tier}
        showSmhReturnBanner
        onBackToSite={handleBackToSite}
        onSwitchToCampaign={() => handleSwitchMode('campaign')}
      />
    );
  }

  return <SmhLandingPage onNavigatePreview={navigateTo} />;
}
