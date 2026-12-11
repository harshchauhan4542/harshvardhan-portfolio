/** Label-and-text rows with a line that draws in above each. */
export default function Facts({ rows }) {
  return (
    <dl className="facts">
      {rows.map(([k, v]) => <div key={k} data-rule=""><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  );
}
