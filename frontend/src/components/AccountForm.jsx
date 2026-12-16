import { useState } from 'react';
import { call, API } from '../api.js';
import { Button, Input } from './ui.jsx';

export default function AccountForm({ role, linkId, defaultUsername, show, onCreated }) {
  const [f, setF] = useState({ username: defaultUsername || '', password: '' });

  const submit = async (e) => {
    e.preventDefault();
    const r = await call('post', `/api/${API.users}/save`, {
      username: f.username,
      password: f.password,
      role,
      enabled: true,
      artistId: role === 'ARTIST' ? linkId : null,
      curatorId: role === 'CURATOR' ? linkId : null,
    });
    show(r);
    if (r.status === 201) onCreated();
  };

  return (
    <form className="flex flex-wrap items-end gap-3" onSubmit={submit}>
      <label className="flex flex-col gap-1 text-sm text-muted">
        <span>Username</span>
        <Input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} required />
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        <span>Password</span>
        <Input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
      </label>
      <Button variant="primary" type="submit">Create {role.toLowerCase()} account</Button>
    </form>
  );
}
