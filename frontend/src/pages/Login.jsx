import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AUTH_MODE, useAuth } from '../auth/AuthContext.jsx';
import { canOpen, homeFor } from '../auth/permissions.js';
import { Button, Input } from '../components/ui.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    const back = location.state?.from?.pathname;
    const dest = back && canOpen(user.role, back) ? back : homeFor(user.role);
    return <Navigate to={dest} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await login(form.username, form.password);
    setBusy(false);
    if (!r.ok) setError(r.message);
  };

  return (
    <div className="grid min-h-screen md:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col justify-end bg-ink px-6 py-8 text-[#efe7d8] md:border-r-[6px] md:border-accent md:px-12 md:py-16">
        <h1 className="font-serif text-3xl font-semibold leading-none tracking-tight md:text-5xl">
          Art Gallery<br />Management
        </h1>
        <p className="mt-4 max-w-[34ch] text-[#c9bfae]">
          Artists, curators, exhibition halls and the works on the walls, in one place.
        </p>
      </div>
      <form className="mx-auto my-10 flex w-[min(380px,90%)] flex-col gap-3.5 self-center" onSubmit={submit}>
        <h2 className="font-serif text-2xl font-semibold">Sign in</h2>
        {error && (
          <p role="alert" className="rounded-md border border-[#e3b5af] bg-[#f8e4e1] px-3.5 py-2.5 text-sm text-bad">
            {error}
          </p>
        )}
        <label className="flex flex-col gap-1 text-sm text-muted">
          <span>Username</span>
          <Input autoFocus value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        </label>
        <label className="flex flex-col gap-1 text-sm text-muted">
          <span>Password</span>
          <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <Button variant="primary" type="submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</Button>
        {AUTH_MODE === 'api' && (
          <p className="mt-1 rounded bg-[#efe6d4] px-3 py-2.5 text-xs text-muted">
            Sign in with the account created for you by a gallery administrator.
          </p>
        )}
        {AUTH_MODE === 'local' && (
          <p className="mt-1 rounded bg-[#efe6d4] px-3 py-2.5 text-xs text-muted">
            <strong>Demo mode.</strong> Accounts are kept in the browser, so roles only control what this
            interface shows; they do not protect the API.<br />
            admin / admin123 &middot; curator / curator123 &middot; artist / artist123
          </p>
        )}
      </form>
    </div>
  );
}
