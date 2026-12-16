import { useEffect, useState } from 'react';
import CrudPage from '../components/CrudPage.jsx';
import AccountForm from '../components/AccountForm.jsx';
import MiniTable from '../components/MiniTable.jsx';
import { API, call, money } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Button, Input } from '../components/ui.jsx';

function SearchBar({ setRows, load, show }) {
  const [q, setQ] = useState('');
  const search = async (e) => {
    e.preventDefault();
    const r = await call('get', API.artistsByLastName, null, { lastName: q });
    if (r.status === 200) {
      setRows(r.data);
      show({ status: 200, data: `${r.data.length} artist(s) with last name "${q}"` });
    } else show(r);
  };
  return (
    <form className="flex flex-wrap items-center gap-2 my-0.5" onSubmit={search}>
      <Input placeholder="Search by last name" value={q} onChange={(e) => setQ(e.target.value)} required />
      <Button type="submit">Search</Button>
      <Button type="button" onClick={() => { setQ(''); load(); }}>Show all</Button>
    </form>
  );
}

export default function Artists() {
  const { can } = useAuth();
  const canAccounts = can('view:users');
  const [linked, setLinked] = useState(new Set());

  const loadLinked = async () => {
    if (!canAccounts) return;
    const r = await call('get', `/api/${API.users}/all`);
    if (r.status === 200) setLinked(new Set(r.data.map((u) => u.artistId).filter(Boolean)));
  };
  useEffect(() => { loadLinked(); }, []);

  const createAccount = (row, { setPanel, show }) =>
    setPanel({
      title: `Create a login for ${row.firstName} ${row.lastName}`,
      body: (
        <AccountForm
          role="ARTIST"
          linkId={row.id}
          defaultUsername={(row.artistCode || '').toLowerCase()}
          show={show}
          onCreated={() => { setPanel(null); loadLinked(); }}
        />
      ),
    });
  const showArtworks = async (row, { setPanel, show }) => {
    const r = await call('get', API.artworksOfArtist(row.artistCode));
    if (r.status !== 200) return show(r);
    setPanel({
      title: `Displayed artworks of ${row.firstName} ${row.lastName} (${row.artistCode})`,
      body: (
        <MiniTable
          empty="This artist has no displayed artworks yet."
          rows={r.data}
          columns={[
            { label: 'Catalogued', render: (a) => a.cataloguedDate },
            { label: 'Title', render: (a) => a.title },
            { label: 'Description', render: (a) => a.description },
            { label: 'Price', render: (a) => money(a.priceRwf) },
          ]}
        />
      ),
    });
  };

  return (
    <CrudPage
      title="Artists"
      intro="Artists who propose exhibitions. The artist code is their unique business key."
      perms={{ create: can('create:artists'), edit: can('edit:artists'), delete: can('delete:artists') }}
      path={API.artists}
      blank={{ firstName: '', lastName: '', artistCode: '', email: '', phone: '' }}
      fields={[
        { name: 'firstName', label: 'First name' },
        { name: 'lastName', label: 'Last name' },
        { name: 'artistCode', label: 'Artist code (e.g. ART-0088)' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'phone', label: 'Phone' },
      ]}
      columns={[
        { label: 'Code', render: (r) => r.artistCode },
        { label: 'First name', render: (r) => r.firstName },
        { label: 'Last name', render: (r) => r.lastName },
        { label: 'Email', render: (r) => r.email },
        { label: 'Phone', render: (r) => r.phone },
      ]}
      toBody={(f) => ({ ...f })}
      toForm={(r) => ({ firstName: r.firstName, lastName: r.lastName, artistCode: r.artistCode, email: r.email, phone: r.phone })}
      toolbar={(ctx) => <SearchBar {...ctx} />}
      rowActions={(row, ctx) => (
        <>
          {can('view:artworks') && <Button variant="link" onClick={() => showArtworks(row, ctx)}>Artworks</Button>}
          {canAccounts && (linked.has(row.id)
            ? <span className="px-1.5 text-sm text-ok">Has account</span>
            : <Button variant="link" onClick={() => createAccount(row, ctx)}>Create account</Button>)}
        </>
      )}
    />
  );
}
