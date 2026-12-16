import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNotify } from '../../notify.js';
import { API, call } from '../../api.js';
import { ui } from '../../components/ui.jsx';
import { Cards, PageHead, Panel, StatCard, StatusBars } from '../../components/Widgets.jsx';

const CARDS = [
  ['artists', 'Artists'],
  ['curators', 'Curators'],
  ['freeExhibitionHalls', 'Free exhibition halls'],
  ['bookingsToday', 'Bookings today'],
  ['proposed', 'Proposed bookings'],
  ['displayedArtworks', 'Displayed artworks'],
];

export default function AdminDashboard() {
  const show = useNotify();
  const [summary, setSummary] = useState(null);
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState(null);

  useEffect(() => {
    (async () => {
      const s = await call('get', API.dashboard);
      if (s.status === 200) setSummary(s.data); else show(s);
      const b = await call('get', API.bookingStats);
      if (b.status === 200) setStats(Object.fromEntries(b.data));
      const u = await call('get', `/api/${API.users}/all`);
      if (u.status === 200) setUsers(u.data);
    })();
  }, [show]);

  const value = (key) => {
    if (!summary) return '-';
    const v = key === 'freeExhibitionHalls' ? (summary.freeExhibitionHalls ?? summary.freeexhibitionHalls) : summary[key];
    return v ?? '-';
  };
  const byRole = (role) => (users ? users.filter((u) => u.role === role).length : '-');

  return (
    <section>
      <PageHead title="The gallery today" text="A summary of the whole gallery: artists, curators, halls, bookings and the artwork catalogue." />
      <Cards>
        {CARDS.map(([key, label]) => <StatCard key={key} label={label} value={value(key)} />)}
      </Cards>
      <Panel title="Bookings per status"><StatusBars counts={stats} /></Panel>
      <Panel title="User accounts" action={<Link className={ui.link} to="/users">Manage users</Link>}>
        <Cards>
          <StatCard label="Accounts in total" value={users ? users.length : '-'} />
          <StatCard label="Curators" value={byRole('CURATOR')} />
          <StatCard label="Artists" value={byRole('ARTIST')} />
        </Cards>
      </Panel>
    </section>
  );
}
