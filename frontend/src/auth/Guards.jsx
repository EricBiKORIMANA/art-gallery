import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { homeFor } from './permissions.js';
import { ui } from '../components/ui.jsx';

export function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  return user ? children : <Navigate to="/login" state={{ from: location }} replace />;
}

export function Denied() {
  const { user } = useAuth();
  return (
    <section>
      <header className="mb-5">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Access denied</h1>
        <p className="mt-1 text-muted max-w-prose">Your role does not allow you to open this page.</p>
      </header>
      <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-md mb-4 border bg-[#f8e4e1] border-[#e3b5af] text-bad"><span className="flex-1">Ask a gallery administrator if you need access.</span></div>
      <Link className={ui.link} to={homeFor(user.role)}>Go to my home page</Link>
    </section>
  );
}

export function RequirePerm({ action, children }) {
  const { can } = useAuth();
  return can(action) ? children : <Denied />;
}
