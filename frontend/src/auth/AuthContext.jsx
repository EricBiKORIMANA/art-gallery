import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { call } from '../api.js';
import { LOCAL_USERS } from './users.js';
import { can as roleCan } from './permissions.js';

const KEY = 'agms.session';
export const AUTH_MODE = import.meta.env.VITE_AUTH_MODE || 'api';
const IDLE_MS = (Number(import.meta.env.VITE_IDLE_MINUTES) || 30) * 60 * 1000;
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

function tokenExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp ? payload.exp * 1000 : null;
  } catch (e) {
    return null;
  }
}

function readSession() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!s) return null;
    const demo = s.token === 'local-demo';
    if ((AUTH_MODE === 'api' && demo) || (AUTH_MODE === 'local' && !demo)) {
      localStorage.removeItem(KEY);
      return null;
    }
    const exp = demo ? null : tokenExpiry(s.token);
    if (exp && exp < Date.now()) {
      localStorage.removeItem(KEY);
      return null;
    }
    return s;
  } catch (e) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    setUser(null);
  }, []);

  const endSession = useCallback((message) => {
    toast.warning(message, { toastId: 'session-ended' });
    logout();
  }, [logout]);

  useEffect(() => {
    const onExpired = () => endSession('Your session has expired. Please sign in again.');
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [endSession]);

  useEffect(() => {
    const onStorage = (e) => { if (e.key === KEY) setUser(readSession()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => endSession('You were signed out after a period of inactivity.'), IDLE_MS);
    };
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, reset, { passive: true }));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, reset));
    };
  }, [user, endSession]);

  useEffect(() => {
    if (!user || user.token === 'local-demo') return undefined;
    const exp = tokenExpiry(user.token);
    if (!exp) return undefined;
    const timer = setTimeout(
      () => endSession('Your session has expired. Please sign in again.'),
      Math.max(0, exp - Date.now())
    );
    return () => clearTimeout(timer);
  }, [user, endSession]);

  const start = (session) => {
    localStorage.setItem(KEY, JSON.stringify(session));
    setUser(session);
  };

  const login = async (username, password) => {
    if (AUTH_MODE === 'api') {
      const r = await call('post', '/api/auth/login', { username, password });
      if (r.status === 200 && r.data && r.data.token) {
        start({
          token: r.data.token,
          username: r.data.username || username,
          displayName: r.data.username || username,
          role: String(r.data.role || '').toUpperCase(),
          artistCode: r.data.artistCode || undefined,
          curatorId: r.data.curatorId || undefined,
        });
        return { ok: true };
      }
      if (r.status === 0) return { ok: false, message: r.data };
      return { ok: false, message: typeof r.data === 'string' && r.data ? r.data : 'Login failed' };
    }
    const u = LOCAL_USERS.find((x) => x.username === username.trim() && x.password === password);
    if (!u) return { ok: false, message: 'Invalid username or password' };
    start({ token: 'local-demo', username: u.username, displayName: u.displayName, role: u.role, artistCode: u.artistCode });
    return { ok: true };
  };

  const value = useMemo(
    () => ({ user, login, logout, can: (action) => roleCan(user?.role, action) }),
    [user, logout]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
