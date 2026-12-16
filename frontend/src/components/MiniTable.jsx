import { ui } from './ui.jsx';
export default function MiniTable({ columns, rows, empty = 'Nothing to show.' }) {
  return (
    <div className="overflow-x-auto border border-line rounded">
      <table className="w-full border-collapse">
        <thead><tr>{columns.map((c) => <th key={c.label} className={ui.th}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={columns.length} className="text-center text-muted p-6">{empty}</td></tr>}
          {rows.map((r, i) => (
            <tr key={r.id || i} className="border-b border-line last:border-0">{columns.map((c) => <td key={c.label} className={ui.td}>{c.render(r)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
