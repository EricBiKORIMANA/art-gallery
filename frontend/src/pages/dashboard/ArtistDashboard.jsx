import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';
import { API, call, money, personName, today } from '../../api.js';
import { ui } from '../../components/ui.jsx';
import Badge from '../../components/Badge.jsx';
import MiniTable from '../../components/MiniTable.jsx';
import { Cards, PageHead, Panel, StatCard, StatusBars, countByStatus } from '../../components/Widgets.jsx';

const byDate = (a, b) => String(a.exhibitionDate).localeCompare(String(b.exhibitionDate));

export default function ArtistDashboard() {
  const { user } = useAuth();
  const show = useNotify();
  const [mine, setMine] = useState([]);
  const [artworks, setArtworks] = useState([]);

  useEffect(() => {
    if (!user.artistCode) return;
    (async () => {
      const b = await call('get', `/api/${API.bookings}/all`);
      if (b.status === 200) setMine(b.data.filter((x) => x.artist?.artistCode === user.artistCode)); else show(b);
      const a = await call('get', API.artworksOfArtist(user.artistCode));
      if (a.status === 200) setArtworks(a.data); else show(a);
    })();
  }, [user.artistCode, show]);

  if (!user.artistCode) {
    return (
      <section>
        <PageHead title="My exhibitions" />
        <Panel title="Your account is not linked to an artist">
          <p className="text-muted">Ask a gallery administrator to link your login to your artist profile. Your bookings and artworks will then appear here.</p>
        </Panel>
      </section>
    );
  }

  const counts = countByStatus(mine);
  const upcoming = mine.filter((b) => (b.status === 'PROPOSED' || b.status === 'ACCEPTED') && b.exhibitionDate >= today()).sort(byDate);
  const total = artworks.reduce((sum, a) => sum + Number(a.priceRwf || 0), 0);

  return (
    <section>
      <PageHead title="My exhibitions" text={`Your bookings and displayed artworks (artist code ${user.artistCode}).`} />
      <Cards>
        <StatCard label="My bookings" value={mine.length} />
        <StatCard label="Waiting for a decision" value={counts.PROPOSED} />
        <StatCard label="Accepted" value={counts.ACCEPTED} />
        <StatCard label="Exhibited" value={counts.EXHIBITED} />
        <StatCard label="My displayed artworks" value={artworks.length} />
        <StatCard label="Value of my artworks" value={money(total)} />
      </Cards>
      <Panel title="My upcoming exhibitions" action={<Link className={ui.link} to="/bookings">Propose a new booking</Link>}>
        <MiniTable
          empty="You have no upcoming booking."
          rows={upcoming}
          columns={[
            { label: 'Date', render: (b) => b.exhibitionDate },
            { label: 'Theme', render: (b) => b.theme },
            { label: 'Curator', render: (b) => personName(b.curator) },
            { label: 'Status', render: (b) => <Badge status={b.status} /> },
          ]}
        />
      </Panel>
      <Panel title="My latest displayed artworks" action={<Link className={ui.link} to="/artworks">All my artworks</Link>}>
        <MiniTable
          empty="None of your artworks has been catalogued yet."
          rows={artworks.slice(0, 5)}
          columns={[
            { label: 'Catalogued', render: (a) => a.cataloguedDate },
            { label: 'Title', render: (a) => a.title },
            { label: 'Price', render: (a) => money(a.priceRwf) },
          ]}
        />
      </Panel>
      <Panel title="My bookings per status"><StatusBars counts={counts} /></Panel>
    </section>
  );
}
