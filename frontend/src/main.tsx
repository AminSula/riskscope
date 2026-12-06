// Global styles first, so component styles can override them
import '@fontsource-variable/inter';
import './styles/index.scss';
import './i18n';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { registerServiceWorker } from './pwa';
import { enableSmoothDetails } from './utils/smoothDetails';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerServiceWorker();

enableSmoothDetails();
