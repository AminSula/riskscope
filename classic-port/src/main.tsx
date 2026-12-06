import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.scss';

// Angular: bootstrapApplication(AppComponent, appConfig).
// StrictMode (development only) renders twice and runs effects twice on purpose, to surface bugs
// like effects without a proper cleanup. Seeing things happen twice in dev is expected.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
