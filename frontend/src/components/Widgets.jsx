import Badge from './Badge.jsx';
import { ui } from './ui.jsx';

export const STATUSES = ['PROPOSED', 'ACCEPTED', 'EXHIBITED', 'DECLINED'];

export const countByStatus = (bookings) =>
  Object.fromEntries(STATUSES.map((s) => [s, bookings.filter((b) => b.status === s).length]));

export function PageHead({ title, text }) {
  return (
    <header className="mb-5">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">{title}</h1>
      {text && <p className="mt-1 max-w-prose text-muted">{text}</p>}
    </header>
  );
}

export function Cards({ children }) {
  return <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">{children}</div>;
}

export function StatCard({ label, value }) {
  return (
    <div className="rounded-md border border-l-4 border-line border-l-accent bg-card px-4 py-3">
      <div className="font-serif text-3xl leading-tight">{value ?? '-'}</div>
      <div className="text-sm text-muted">{label}</div>
    </div>
  );
}

export function Panel({ title, action, children }) {
  return (
    <section className={ui.card}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-serif text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function StatusBars({ counts }) {
  const max = Math.max(1, ...Object.values(counts).map(Number));
  return (
    <div className="flex flex-col gap-2.5">
      {STATUSES.map((s) => (
        <div className="grid grid-cols-[110px_1fr_40px] items-center gap-3" key={s}>
          <Badge status={s} />
          <div className="h-3.5 overflow-hidden rounded-sm bg-[#ece4d4]">
            <div className={`h-full ${ui.fill[s]}`} style={{ width: `${((counts[s] || 0) / max) * 100}%` }} />
          </div>
          <span className="text-right tabular-nums">{counts[s] || 0}</span>
        </div>
      ))}
    </div>
  );
}
