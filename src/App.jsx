import { lazy, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';

// Other pages are split into their own files, fetched once the first page has settled (or when visited, if sooner).
const pages = { projects: () => import('./pages/Projects'), experience: () => import('./pages/Experience'), contact: () => import('./pages/Contact') };
const Projects = lazy(pages.projects);
const Experience = lazy(pages.experience);
const Contact = lazy(pages.contact);
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  useEffect(() => {
    const t = setTimeout(() => Object.values(pages).forEach((load) => load().catch(() => {})), 3000);
    return () => clearTimeout(t);
  }, []);
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="projects" element={<Projects />} />
        <Route path="experience" element={<Experience />} />
        <Route path="websites" element={<Navigate to="/projects#concepts" replace />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
