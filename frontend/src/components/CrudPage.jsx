import { useCallback, useEffect, useRef, useState } from 'react';
import { call } from '../api.js';
import { useNotify } from '../notify.js';
import Field from './Field.jsx';
import { Button, ui } from './ui.jsx';

export default function CrudPage({
  title, intro, path, fields, columns, blank, toBody, toForm,
  toolbar, rowActions, perms = {}, rowFilter,
}) {
  const allow = { create: true, edit: true, delete: true, ...perms };
  const filterRef = useRef(rowFilter);
  filterRef.current = rowFilter;
  const [rows, setRowsRaw] = useState([]);
  const setRows = useCallback((r) => setRowsRaw(filterRef.current ? r.filter(filterRef.current) : r), []);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [panel, setPanel] = useState(null);
  const show = useNotify();

  const load = useCallback(async () => {
    const r = await call('get', `/api/${path}/all`);
    if (r.status === 200 && Array.isArray(r.data)) setRows(r.data);
    else show(r);
  }, [path, show, setRows]);

  useEffect(() => { load(); }, [load]);

  const change = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const submit = async (e) => {
    e.preventDefault();
    const body = toBody(form);
    const r = editId
      ? await call('put', `/api/${path}/update/${editId}`, body)
      : await call('post', `/api/${path}/save`, body);
    show(r);
    if (r.status >= 200 && r.status < 300) {
      setForm(blank);
      setEditId(null);
      load();
    }
  };

  const edit = (row) => {
    setEditId(row.id);
    setForm(toForm(row));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancel = () => { setEditId(null); setForm(blank); };

  const remove = async (row) => {
    if (!window.confirm('Delete this record? This cannot be undone.')) return;
    const r = await call('delete', `/api/${path}/delete/${row.id}`);
    show(r);
    load();
  };

  const ctx = { setRows, load, show, setPanel };
  const fieldList = typeof fields === 'function' ? fields(editId, form) : fields;

  return (
    <section>
      <header className="mb-5">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">{title}</h1>
        {intro && <p className="mt-1 text-muted max-w-prose">{intro}</p>}
      </header>

      {(allow.create || (allow.edit && editId)) && (
      <form className="bg-card border border-line rounded-md p-4 mb-4" onSubmit={submit}>
        <h2 className="font-serif text-lg font-semibold mb-3">{editId ? 'Edit record' : 'Add a record'}</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
          {fieldList.map((f) => (
            <Field key={f.name} field={f} value={form[f.name]} onChange={change} />
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="primary" type="submit">{editId ? 'Update' : 'Save'}</Button>
          {editId && <Button type="button" onClick={cancel}>Cancel</Button>}
        </div>
      </form>
      )}

      {toolbar && <div className="mb-4">{toolbar(ctx)}</div>}

      {panel && (
        <div className="bg-card border border-line rounded-md p-4 mb-4">
          <div className="flex justify-between items-center mb-2">
            <h2 className="font-serif text-lg font-semibold mb-3">{panel.title}</h2>
            <Button variant="link" onClick={() => setPanel(null)}>Close</Button>
          </div>
          {panel.body}
        </div>
      )}

      <div className="bg-card border border-line rounded-md mb-4 overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {columns.map((c) => <th key={c.label} className={ui.th}>{c.label}</th>)}
              <th className={ui.th + ' text-right'}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={columns.length + 1} className="text-center text-muted p-6">No records to show.</td></tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line last:border-0">
                {columns.map((c) => <td key={c.label} className={ui.td}>{c.render(row)}</td>)}
                <td className="px-3 py-2.5 text-right whitespace-nowrap align-top">
                  {rowActions && rowActions(row, ctx)}
                  {allow.edit && <Button variant="link" onClick={() => edit(row)}>Edit</Button>}
                  {allow.delete && <Button variant="linkDanger" onClick={() => remove(row)}>Delete</Button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
