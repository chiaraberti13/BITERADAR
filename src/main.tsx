import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './identity.css';
import './ecosystem-layout.css';
import { initTheme } from './ds';
import { readLegacyTheme } from './store';

initTheme(readLegacyTheme);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if (import.meta.env.PROD && location.protocol !== 'moz-extension:' && 'serviceWorker' in navigator) {
  // Auto-update: reload once when a new service worker takes control, skipping
  // the first install so there is no extra reload on the first visit.
  const hadController = !!navigator.serviceWorker.controller;
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing || !hadController) return;
    refreshing = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
