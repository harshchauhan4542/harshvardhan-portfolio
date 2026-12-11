import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import CavernScene from '../components/game/CavernScene';

export default function NotFound() {
  usePageMeta('Page not found');
  return (
    <section className="page-hero page-hero--lost">
      <CavernScene seed={404} shade="center" />
      <div className="wrap page-hero__inner">
        <p className="eyebrow">Lost in the dark</p>
        <h1 className="page-hero__title page-hero__title--static">This passage leads nowhere.</h1>
        <p className="page-hero__lead">The page you were looking for doesn't exist. Head back to the gate, or open the map with M.</p>
        <div className="page-hero__actions">
          <Link className="btn btn--primary" to="/">Back to the gate</Link>
          <Link className="btn btn--ghost" to="/projects">See my projects</Link>
        </div>
      </div>
    </section>
  );
}
