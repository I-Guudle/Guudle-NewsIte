export function RecordList({
  rows,
}: {
  rows: { id: string; title: string; meta: string; aside?: string }[];
}) {
  if (rows.length === 0) return <p className="text-sm text-slate-500">Nothing is recorded yet.</p>;
  return (
    <ul className="space-y-2">
      {rows.map((row) => (
        <li key={row.id} className="card flex items-center justify-between gap-3">
          <span>
            <strong>{row.title}</strong>
            <br />
            <span className="text-sm text-slate-500">{row.meta}</span>
          </span>
          {row.aside ? <span className="text-sm font-semibold text-navy">{row.aside}</span> : null}
        </li>
      ))}
    </ul>
  );
}
