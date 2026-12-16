import { ui } from './ui.jsx';

export default function Badge({ status }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded-sm border text-xs font-medium ${ui.badge[status] || ''}`}>
      {status}
    </span>
  );
}
