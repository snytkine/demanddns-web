import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { analyticsMeasurementId } from './config/analytics';
import { initAnalytics } from './lib/analytics';
import { readReleaseData, ReleaseDataContext } from './lib/releaseData';
import { hasStaticPage, movedTopic } from './lib/startup';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

const base = import.meta.env.BASE_URL;
const moved = movedTopic(window.location, base);
if (moved) window.history.replaceState(null, '', moved);

const measurementId = analyticsMeasurementId(import.meta.env, navigator);
if (measurementId) initAnalytics(measurementId);

const app = (
  <StrictMode>
    <BrowserRouter basename={base}>
      <ReleaseDataContext value={readReleaseData(document)}>
        <App />
      </ReleaseDataContext>
    </BrowserRouter>
  </StrictMode>
);

if (hasStaticPage(root, window.location, base)) hydrateRoot(root, app);
else createRoot(root).render(app);
