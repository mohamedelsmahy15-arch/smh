import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import RootApp from './RootApp.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

// Register service worker for PWA installability and offline support
try {
  registerSW({ immediate: true });
} catch {
  // Ignore SW registration errors in restricted preview contexts
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <RootApp />
  </ErrorBoundary>
);
