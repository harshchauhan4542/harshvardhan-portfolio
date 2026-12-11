import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import Layout from './components/layout/Layout';
import Home from './pages/Home';

// Other pages are split into their own files and fetched when first visited.
const Experience = lazy(() => import('./pages/Experience'));
const Websites = lazy(() => import('./pages/Websites'));
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <GameProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="experience" element={<Experience />} />
          <Route path="projects" element={<Websites />} />
          <Route path="websites" element={<Navigate to="/projects" replace />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </GameProvider>
  );
}
