export function Alerts({ notice, error }: { notice?: string; error?: string }) {
  return (
    <>
      {notice ? <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900" role="status">{notice}</p> : null}
      {error ? <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p> : null}
    </>
  );
}

export function PageTitle({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-extrabold text-navy">{title}</h1>
      {text ? <p className="mt-1 max-w-2xl text-sm text-slate-600">{text}</p> : null}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-slate-500">
      <ol className="flex flex-wrap gap-1">
        {items.map((item, index) => (
          <li key={item.label} className="flex gap-1">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? <a className="font-semibold text-aqua" href={item.href}>{item.label}</a> : <span>{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="card text-sm">
      <p className="font-bold text-navy">{title}</p>
      <p className="mt-1 text-slate-600">{text}</p>
    </div>
  );
}

export function ErrorState({ text }: { text: string }) {
  return <p className="card text-sm text-red-800" role="alert">{text}</p>;
}

export function LoadingState({ text = "Loading records" }: { text?: string }) {
  return <p className="card text-sm text-slate-600" role="status">{text}</p>;
}

export function Pagination({ page, pageSize, total, href }: { page: number; pageSize: number; total: number; href: (page: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm">
      <p className="text-slate-500">{total} records</p>
      <div className="flex gap-2">
        {page > 1 ? <a className="btn-ghost" href={href(page - 1)}>Previous</a> : <span className="btn-ghost opacity-50">Previous</span>}
        <span className="px-2 py-2">Page {page} of {pages}</span>
        {page < pages ? <a className="btn-ghost" href={href(page + 1)}>Next</a> : <span className="btn-ghost opacity-50">Next</span>}
      </div>
    </nav>
  );
}

export function StatusPill({ value }: { value: string }) {
  const tone = value === "PAID" || value === "ACTIVE" || value === "DONE" || value === "RESOLVED" || value === "SUCCEEDED"
    ? "bg-emerald-50 text-emerald-800"
    : value === "OVERDUE" || value === "URGENT" || value === "FAILED" || value === "SUSPENDED"
      ? "bg-red-50 text-red-800"
      : "bg-slate-100 text-slate-700";
  return <span className={`rounded-full px-2 py-1 text-[11px] font-bold uppercase tracking-wide ${tone}`}>{value.replaceAll("_", " ")}</span>;
}
