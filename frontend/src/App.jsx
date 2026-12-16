import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './auth/AuthContext.jsx';
import { RequireAuth, RequirePerm } from './auth/Guards.jsx';
import { homeFor } from './auth/permissions.js';
import { Button } from './components/ui.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ArtStyles from './pages/ArtStyles.jsx';
import ExhibitionHalls from './pages/ExhibitionHalls.jsx';
import Curators from './pages/Curators.jsx';
import Artists from './pages/Artists.jsx';
import Bookings from './pages/Bookings.jsx';
import Artworks from './pages/Artworks.jsx';
import Users from './pages/Users.jsx';

const ROUTES = [
  { to: '/', label: 'Dashboard', view: 'dashboard', el: <Dashboard /> },
  { to: '/bookings', label: 'Exhibition bookings', view: 'bookings', el: <Bookings /> },
  { to: '/artworks', label: 'Displayed artworks', view: 'artworks', el: <Artworks /> },
  { to: '/artists', label: 'Artists', view: 'artists', el: <Artists /> },
  { to: '/curators', label: 'Curators', view: 'curators', el: <Curators /> },
  { to: '/halls', label: 'Exhibition halls', view: 'halls', el: <ExhibitionHalls /> },
  { to: '/art-styles', label: 'Art styles', view: 'artstyles', el: <ArtStyles /> },
  { to: '/users', label: 'Users', view: 'users', el: <Users /> }, 
];

const navClass = ({ isActive }) =>
  `block px-3 py-2 rounded border-l-[3px] no-underline ${
    isActive
      ? 'text-white bg-[#332b22] border-l-accent'
      : 'text-[#cfc5b3] border-l-transparent hover:bg-[#2f2820] hover:text-white'
  }`;

function Shell() {
  const { user, can, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate('/login', { replace: true });
  };
  return (
    <div className="grid min-h-screen md:grid-cols-[220px_1fr]">
      <aside className="flex flex-col bg-ink text-[#efe7d8] px-4 py-6 md:sticky md:top-0 md:h-screen">
        <div className="font-serif text-xl leading-tight px-2 pb-5 mb-4 border-b border-[#4a4237]">
          Art Gallery<br />Management
        </div>
        <nav className="flex flex-1 flex-row flex-wrap gap-0.5 md:flex-col">
          {ROUTES.filter((r) => can(`view:${r.view}`)).map((r) => (
            <NavLink key={r.to} to={r.to} end={r.to === '/'} className={navClass}>{r.label}</NavLink>
          ))}
        </nav>
        <div className="mt-6 pt-4 px-2 border-t border-[#4a4237]">
          <div className="text-white">{user.displayName || user.username}</div>
          <div className="text-xs tracking-widest text-[#b9ad98] mb-2.5">{user.role}</div>
          <Button variant="ghost" onClick={signOut}>Sign out</Button>
        </div>
      </aside>
      <main key={user.username} className="w-full max-w-275 p-5 md:px-9 md:pt-8 md:pb-16">
        <Routes>
          {ROUTES.map((r) => (
            <Route key={r.to} path={r.to} element={<RequirePerm action={`view:${r.view}`}>{r.el}</RequirePerm>} />
          ))}
          <Route path="*" element={<Navigate to={homeFor(user.role)} replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/*" element={<RequireAuth><Shell /></RequireAuth>} />
    </Routes>
  );
}
