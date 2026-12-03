import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Font di-host sendiri lewat npm (tanpa request ke Google Fonts)
import '@fontsource-variable/inter';
import '@fontsource-variable/playfair-display';
import '@fontsource-variable/playfair-display/wght-italic.css';
import App from '@/app/App';
import '@/styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
