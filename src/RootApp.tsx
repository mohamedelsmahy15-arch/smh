import { useCallback, useEffect, useState } from 'react';
import App from './App.tsx';
import { SmhLandingPage } from './components/smh/SmhLandingPage.tsx';
import { parseRouteState, type SmhRouteState } from './utils/smhSite';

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

  if (route.view === 'preview') {
    const previewKey = `${route.sample}-${route.tier || 'default'}-${route.startChallenge ? 'c' : 'n'}-${route.brand || 'nobrand'}-${route.openHub ? route.hubRole : 'nohub'}`;
    return (
      <App
        key={previewKey}
        tierContext={route.tier}
        showSmhReturnBanner
        onBackToSite={handleBackToSite}
      />
    );
  }

  return <SmhLandingPage onNavigatePreview={navigateTo} />;
}
