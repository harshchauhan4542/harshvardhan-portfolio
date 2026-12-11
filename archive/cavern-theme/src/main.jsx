import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { prefersReducedMotion } from './lib/motion';
import 'lenis/dist/lenis.css';
import './styles/index.css';

// Animation start states only apply when motion is allowed.
if (!prefersReducedMotion()) document.documentElement.classList.add('motion');
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
