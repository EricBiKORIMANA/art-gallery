import { useEffect, useState } from 'react';
import CrudPage from '../components/CrudPage.jsx';
import { API, call, personName } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';

const ROLES = ['ADMIN', 'CURATOR', 'ARTIST'];

export default function Users() {
  const { user: me } = useAuth();
  const [artists, setArtists] = useState([]);
  const [curators, setCurators] = useState([]);

  useEffect(() => {
    (async () => {
      const a = await call('get', `/api/${API.artists}/all`);
      const c = await call('get', `/api/${API.curators}/all`);
      if (a.status === 200) setArtists(a.data);
      if (c.status === 200) setCurators(c.data);
    })();
  }, []);

  const curatorName = (id) => {
    const c = curators.find((x) => x.id === id);
    return c ? personName(c) : id;
  };

  return (
    <CrudPage
      title="Users"
      intro="Accounts that can sign in. An ARTIST account is linked to an artist and a CURATOR account to a curator."
      path={API.users}
      blank={{ username: '', password: '', role: 'ARTIST', enabled: true, artistId: '', curatorId: '' }}
      fields={(editId, form) => [
        { name: 'username', label: 'Username' },
        { name: 'password', label: editId ? 'New password (leave empty to keep)' : 'Password', type: 'password', required: !editId },
        { name: 'role', label: 'Role', type: 'select', options: ROLES.map((r) => ({ value: r, label: r })) },
        ...(form.role === 'ARTIST'
          ? [{ name: 'artistId', label: 'Linked artist', type: 'select', options: artists.map((a) => ({ value: a.id, label: `${personName(a)} (${a.artistCode})` })) }]
          : []),
        ...(form.role === 'CURATOR'
          ? [{ name: 'curatorId', label: 'Linked curator', type: 'select', options: curators.map((c) => ({ value: c.id, label: personName(c) })) }]
          : []),
        { name: 'enabled', label: 'Account enabled', type: 'checkbox' },
      ]}
      columns={[
        { label: 'Username', render: (r) => r.username },
        { label: 'Role', render: (r) => r.role },
        { label: 'Enabled', render: (r) => (r.enabled ? 'Yes' : 'Blocked') },
        { label: 'Linked to', render: (r) => (r.artistCode ? `Artist ${r.artistCode}` : r.curatorId ? `Curator ${curatorName(r.curatorId)}` : '-') },
      ]}
      toBody={(f) => ({
        username: f.username,
        ...(f.password ? { password: f.password } : {}),
        role: f.role,
        enabled: f.enabled,
        artistId: f.role === 'ARTIST' && f.artistId ? f.artistId : null,
        curatorId: f.role === 'CURATOR' && f.curatorId ? f.curatorId : null,
      })}
      toForm={(r) => ({
        username: r.username, password: '', role: r.role, enabled: r.enabled,
        artistId: r.artistId || '', curatorId: r.curatorId || '',
      })}
      rowActions={(row) => (row.username === me.username ? <span className="px-1.5 text-sm text-muted">(you)</span> : null)}
    />
  );
}
