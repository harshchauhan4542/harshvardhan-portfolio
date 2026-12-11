import ParticleStage from '../figures/ParticleStage';

/** Blue header of the inner pages: title, short lead and a particle sculpture. */
export default function PageHead({ title, shape, children }) {
  return (
    <header className="page-head">
      <ParticleStage shapes={[shape]} spot="page" />
      <div className="wrap page-head__text">
        <h1 data-hero-title="">{title}</h1>
        {children && <p className="lead" data-hero-fade="">{children}</p>}
      </div>
    </header>
  );
}
