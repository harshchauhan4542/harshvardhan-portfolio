import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { useMotion } from '../hooks/useMotion';
import PageHead from '../components/ui/PageHead';

export default function NotFound() {
  const root = useRef(null);
  usePageMeta('Page not found');
  useMotion(root);
  return (
    <div ref={root} className="lost">
      <PageHead shape="paperPlane" title="This page doesn't exist.">The link may be old or mistyped.</PageHead>
      <div className="wrap actions" data-hero-fade="">
        <Link className="btn" to="/">Go to the home page</Link>
        <Link className="btn btn--outline" to="/projects">See my projects</Link>
      </div>
    </div>
  );
}
