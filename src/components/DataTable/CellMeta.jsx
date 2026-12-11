// A table row's other details as one grey line under its name, shown only on narrow screens (table.css),
// where those columns are hidden (`responsive: ['md']`). Parts with nothing in them are left out.

/** @param {{ parts: import('react').ReactNode[] }} props Joined with " · ". */
export function CellMeta({ parts }) {
  const shown = parts.filter((part) => part !== null && part !== undefined && part !== '');
  if (!shown.length) return null;
  return <div className="table-cell-meta">{shown.flatMap((part, i) => (i ? [' · ', part] : [part]))}</div>;
}
