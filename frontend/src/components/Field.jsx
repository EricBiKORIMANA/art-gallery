import { Input, Select } from './ui.jsx';
export default function Field({ field, value, onChange }) {
  const { name, label, type = 'text', options = [], required = true, min } = field;
  const set = (v) => onChange(name, v);
  if (type === 'multi') {
    const chosen = value || [];
    const toggle = (id) => set(chosen.includes(id) ? chosen.filter((v) => v !== id) : [...chosen, id]);
    return (
      <div role="group" aria-label={label} className="flex flex-col gap-1 text-sm text-muted">
        <span>{label}</span>
        <div className="flex max-h-48 flex-col gap-2 overflow-y-auto rounded border border-[#c9bda9] bg-white p-3">
          {options.length === 0 && <span className="text-muted">Nothing to choose from yet.</span>}
          {options.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                className="size-4 accent-accent"
                checked={chosen.includes(o.value)}
                onChange={() => toggle(o.value)}
              />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  let control;
  if (type === 'select') {
    control = (
      <Select value={value ?? ''} onChange={(e) => set(e.target.value)} required={required}>
        <option value="">{required ? 'Choose...' : 'None'}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </Select>
    );
  } else if (type === 'checkbox') {
    return (
      <label className="flex items-center gap-2 pt-6 text-sm text-ink">
        <input type="checkbox" className="size-4 accent-accent" checked={Boolean(value)} onChange={(e) => set(e.target.checked)} />
        <span>{label}</span>
      </label>
    );
  } else {
    control = (
      <Input type={type} value={value ?? ''} min={min} required={required} onChange={(e) => set(e.target.value)} />
    );
  }
  return (
    <label className="flex flex-col gap-1 text-sm text-muted">
      <span>{label}</span>
      {control}
    </label>
  );
}
