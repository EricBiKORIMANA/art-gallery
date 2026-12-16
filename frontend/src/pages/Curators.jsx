import { useEffect, useState } from 'react';
import CrudPage from '../components/CrudPage.jsx';
import AccountForm from '../components/AccountForm.jsx';
import MiniTable from '../components/MiniTable.jsx';
import { API, call, personName } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Button, Input, Select } from '../components/ui.jsx';

function Filter({ setRows, load, show }) {
  const [name, setName] = useState('');
  const go = async (e) => {
    e.preventDefault();
    const r = await call('get', API.curatorsByStyle, null, { name });
    if (r.status === 200) {
      setRows(r.data);
      show({ status: 200, data: `${r.data.length} curator(s) hold "${name}"` });
    } else show(r);
  };
  return (
    <form className="flex flex-wrap items-center gap-2 my-0.5" onSubmit={go}>
      <Input placeholder="Filter by art style (e.g. painting)" value={name} onChange={(e) => setName(e.target.value)} required />
      <Button type="submit">Filter</Button>
      <Button type="button" onClick={() => { setName(''); load(); }}>Show all</Button>
    </form>
  );
}

function AddStyleForm({ curator, styles, show, onDone }) {
  const [styleId, setStyleId] = useState('');
  // only offer the art styles this curator does not hold yet
  const available = styles.filter((s) => !(curator.artStyles || []).some((x) => x.id === s.id));

  const submit = async (e) => {
    e.preventDefault();
    const r = await call('put', API.curatorAddStyle(curator.id, styleId));
    show(r);
    if (r.status === 200) onDone();
  };

  if (available.length === 0) {
    return <p className="text-muted">This curator already holds every art style.</p>;
  }
  return (
    <form className="flex flex-wrap items-end gap-3" onSubmit={submit}>
      <label className="flex flex-col gap-1 text-sm text-muted">
        <span>Art style</span>
        <Select value={styleId} onChange={(e) => setStyleId(e.target.value)} required>
          <option value="">Choose an art style...</option>
          {available.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
      </label>
      <Button variant="primary" type="submit">Add art style</Button>
    </form>
  );
}

function MoveHallForm({ curator, show, onDone }) {
  const [freeHalls, setFreeHalls] = useState(null); // null while loading
  const [hallNumber, setHallNumber] = useState('');

  // only halls that no curator occupies can be chosen
  useEffect(() => {
    (async () => {
      const r = await call('get', API.freeHalls);
      if (r.status === 200) setFreeHalls(r.data);
      else { setFreeHalls([]); show(r); }
    })();
  }, [show]);

  const submit = async (e) => {
    e.preventDefault();
    const r = await call('patch', API.curatorMoveHall(curator.id), null, { hallNumber });
    show(r);
    if (r.status === 200) onDone();
  };

  const current = curator.exhibitionHall;
  if (freeHalls === null) return <p className="text-muted">Loading free halls...</p>;
  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        Current hall: {current ? `${current.hallNumber} - ${current.name}` : 'none'}. The old hall becomes free after the change.
      </p>
      {freeHalls.length === 0 ? (
        <p className="text-muted">No exhibition hall is free at the moment.</p>
      ) : (
        <form className="flex flex-wrap items-end gap-3" onSubmit={submit}>
          <label className="flex flex-col gap-1 text-sm text-muted">
            <span>New exhibition hall</span>
            <Select value={hallNumber} onChange={(e) => setHallNumber(e.target.value)} required>
              <option value="">Choose a free hall...</option>
              {freeHalls.map((h) => <option key={h.id} value={h.hallNumber}>{h.hallNumber} - {h.name}</option>)}
            </Select>
          </label>
          <Button variant="primary" type="submit">Change hall</Button>
        </form>
      )}
    </div>
  );
}

export default function Curators() {
  const { user, can } = useAuth();
  const isCurator = user.role === 'CURATOR';
  const canAccounts = can('view:users');
  const [linked, setLinked] = useState(new Set());

  const loadLinked = async () => {
    if (!canAccounts) return;
    const r = await call('get', `/api/${API.users}/all`);
    if (r.status === 200) setLinked(new Set(r.data.map((u) => u.curatorId).filter(Boolean)));
  };
  useEffect(() => { loadLinked(); }, []);

  const createAccount = (row, { setPanel, show }) =>
    setPanel({
      title: `Create a login for ${personName(row)}`,
      body: (
        <AccountForm
          role="CURATOR"
          linkId={row.id}
          defaultUsername={(row.email || '').split('@')[0].toLowerCase()}
          show={show}
          onCreated={() => { setPanel(null); loadLinked(); }}
        />
      ),
    });
  const [halls, setHalls] = useState([]);
  const [styles, setStyles] = useState([]);

  useEffect(() => {
    (async () => {
      const h = await call('get', `/api/${API.halls}/all`);
      const s = await call('get', `/api/${API.artStyles}/all`);
      if (h.status === 200) setHalls(h.data);
      if (s.status === 200) setStyles(s.data);
    })();
  }, []);

  const addStyle = (row, { setPanel, show, load }) =>
    setPanel({
      title: `Add an art style to ${personName(row)}`,
      body: (
        <AddStyleForm
          curator={row}
          styles={styles}
          show={show}
          onDone={() => { setPanel(null); load(); }}
        />
      ),
    });

  const moveHall = (row, { setPanel, show, load }) =>
    setPanel({
      title: `Change the exhibition hall of ${personName(row)}`,
      body: <MoveHallForm curator={row} show={show} onDone={() => { setPanel(null); load(); }} />,
    });

  const artistsOf = async (row, { show, setPanel }) => {
    const r = await call('get', API.artistsOfCurator(row.id));
    if (r.status !== 200) return show(r);
    setPanel({
      title: `Artists of ${personName(row)}`,
      body: (
        <MiniTable
          empty="No artist has a booking with this curator."
          rows={r.data}
          columns={[
            { label: 'Code', render: (a) => a.artistCode },
            { label: 'Name', render: (a) => personName(a) },
            { label: 'Email', render: (a) => a.email },
          ]}
        />
      ),
    });
  };

  return (
    <CrudPage
      title="Curators"
      intro={
        isCurator
          ? (user.curatorId
            ? 'Your profile: your exhibition hall and your art styles.'
            : 'Your login is not linked to a curator profile yet. Ask an administrator, then sign out and sign in again.')
          : 'Each curator is responsible for one exhibition hall and specialises in several art styles.'
      }
      rowFilter={isCurator ? (c) => c.id === user.curatorId : undefined}
      perms={{ create: can('create:curators'), edit: can('edit:curators'), delete: can('delete:curators') }}
      path={API.curators}
      blank={{ firstName: '', lastName: '', email: '', hall: '', styles: [] }}
      fields={[
        { name: 'firstName', label: 'First name' },
        { name: 'lastName', label: 'Last name' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'hall', label: 'Exhibition hall', type: 'select', required: false, options: halls.map((h) => ({ value: h.id, label: `Hall ${h.hallNumber} - ${h.name}` })) },
        { name: 'styles', label: 'Art styles', type: 'multi', options: styles.map((s) => ({ value: s.id, label: s.name })) },
      ]}
      columns={[
        { label: 'Name', render: (r) => personName(r) },
        { label: 'Email', render: (r) => r.email },
        { label: 'Hall', render: (r) => (r.exhibitionHall ? `${r.exhibitionHall.hallNumber} - ${r.exhibitionHall.name}` : 'none') },
        { label: 'Art styles', render: (r) => (r.artStyles || []).map((s) => <span key={s.id} className="inline-block bg-[#efe6d4] rounded-sm px-2 mr-1 mb-0.5 text-sm">{s.name}</span>) },
      ]}
      toBody={(f) => ({
        firstName: f.firstName,
        lastName: f.lastName,
        email: f.email,
        exhibitionHall: f.hall ? { id: f.hall } : null,
        artStyles: f.styles.map((id) => ({ id })),
      })}
      toForm={(r) => ({
        firstName: r.firstName, lastName: r.lastName, email: r.email,
        hall: r.exhibitionHall ? r.exhibitionHall.id : '',
        styles: (r.artStyles || []).map((s) => s.id),
      })}
      toolbar={isCurator ? undefined : (ctx) => <Filter {...ctx} />}
      rowActions={(row, ctx) => (
        <>
          {can('curator:assign') && <Button variant="link" onClick={() => addStyle(row, ctx)}>Add style</Button>}
          {can('curator:assign') && <Button variant="link" onClick={() => moveHall(row, ctx)}>Change hall</Button>}
          <Button variant="link" onClick={() => artistsOf(row, ctx)}>Artists</Button>
          {canAccounts && (linked.has(row.id)
            ? <span className="px-1.5 text-sm text-ok">Has account</span>
            : <Button variant="link" onClick={() => createAccount(row, ctx)}>Create account</Button>)}
        </>
      )}
    />
  );
}
