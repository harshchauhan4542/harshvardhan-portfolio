/** Section title with a short note beside it (stacked on small screens). */
export default function SectionHead({ title, children, stack = false, as: H = 'h2' }) {
  return (
    <div className={`section-head${stack ? ' section-head--stack' : ''}`}>
      <H data-reveal="blur">{title}</H>
      {children && <p>{children}</p>}
    </div>
  );
}
