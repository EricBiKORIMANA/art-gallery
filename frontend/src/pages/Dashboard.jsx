import { useAuth } from '../auth/AuthContext.jsx';
import AdminDashboard from './dashboard/AdminDashboard.jsx';
import CuratorDashboard from './dashboard/CuratorDashboard.jsx';
import ArtistDashboard from './dashboard/ArtistDashboard.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  if (user.role === 'ADMIN') return <AdminDashboard />;
  if (user.role === 'CURATOR') return <CuratorDashboard />;
  return <ArtistDashboard />;
}
