import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { analyticsMeasurementId } from './config/analytics';
import { initAnalytics } from './lib/analytics';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

const measurementId = analyticsMeasurementId(import.meta.env, navigator);
if (measurementId) initAnalytics(measurementId);

createRoot(root).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
