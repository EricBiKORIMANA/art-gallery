import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';
import { API, call, personName, today } from '../../api.js';
import { Button, ui } from '../../components/ui.jsx';
import Badge from '../../components/Badge.jsx';
import MiniTable from '../../components/MiniTable.jsx';
import { Cards, PageHead, Panel, StatCard, StatusBars, countByStatus } from '../../components/Widgets.jsx';

const byDate = (a, b) => String(a.exhibitionDate).localeCompare(String(b.exhibitionDate));

export default function CuratorDashboard() {
  const { user } = useAuth();
  const show = useNotify();
  const [curator, setCurator] = useState(null);
  const [mine, setMine] = useState([]);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!user.curatorId) return;
    (async () => {
      const c = await call('get', `/api/${API.curators}/${user.curatorId}`);
      if (c.status === 200) setCurator(c.data); else show(c);
      const b = await call('get', `/api/${API.bookings}/all`);
      if (b.status === 200) setMine(b.data.filter((x) => x.curator?.id === user.curatorId)); else show(b);
    })();
  }, [user.curatorId, reload, show]);

  const decide = async (b, to) => {
    if (!window.confirm(`Change status from ${b.status} to ${to}?`)) return;
    show(await call('patch', API.bookingStatus(b.id), null, { status: to }));
    setReload((n) => n + 1);
  };

  if (!user.curatorId) {
    return (
      <section>
        <PageHead title="My exhibitions" />
        <Panel title="Your account is not linked to a curator">
          <p className="text-muted">Ask a gallery administrator to link your login to your curator profile. Your own bookings will then appear here.</p>
        </Panel>
      </section>
    );
  }

  const counts = countByStatus(mine);
  const waiting = mine.filter((b) => b.status === 'PROPOSED').sort(byDate);
  const upcoming = mine.filter((b) => b.status === 'ACCEPTED' && b.exhibitionDate >= today()).sort(byDate);
  const hall = curator?.exhibitionHall;

  return (
    <section>
      <PageHead title={`Welcome, ${curator ? curator.firstName : 'curator'}`} text="Your hall, your art styles and the bookings that are waiting for you." />
      <Cards>
        <StatCard label="Waiting for my decision" value={counts.PROPOSED} />
        <StatCard label="Accepted, coming up" value={upcoming.length} />
        <StatCard label="Exhibited so far" value={counts.EXHIBITED} />
        <StatCard label="My hall" value={hall ? `Hall ${hall.hallNumber}` : 'None'} />
      </Cards>
      <Panel title="My profile">
        <p className="text-sm">
          <strong>Hall:</strong> {hall ? `${hall.hallNumber} - ${hall.name}` : 'no hall assigned'}
        </p>
        <p className="mt-1 text-sm">
          <strong>Art styles:</strong>{' '}
          {(curator?.artStyles || []).length === 0 ? 'none' : curator.artStyles.map((s) => <span key={s.id} className="mr-1 inline-block rounded-sm bg-[#efe6d4] px-2 text-sm">{s.name}</span>)}
        </p>
      </Panel>
      <Panel title="Proposals waiting for my decision" action={<Link className={ui.link} to="/bookings">All bookings</Link>}>
        <MiniTable
          empty="No proposal is waiting for you."
          rows={waiting}
          columns={[
            { label: 'Date', render: (b) => b.exhibitionDate },
            { label: 'Theme', render: (b) => b.theme },
            { label: 'Artist', render: (b) => personName(b.artist) },
            { label: '', render: (b) => (
              <span className="whitespace-nowrap">
                <Button variant="link" onClick={() => decide(b, 'ACCEPTED')}>Accept</Button>
                <Button variant="linkDanger" onClick={() => decide(b, 'DECLINED')}>Decline</Button>
              </span>
            ) },
          ]}
        />
      </Panel>
      <Panel title="My upcoming exhibitions" action={<Link className={ui.link} to="/artworks">Catalogue artworks</Link>}>
        <MiniTable
          empty="No accepted booking is coming up."
          rows={upcoming}
          columns={[
            { label: 'Date', render: (b) => b.exhibitionDate },
            { label: 'Theme', render: (b) => b.theme },
            { label: 'Artist', render: (b) => personName(b.artist) },
            { label: 'Status', render: (b) => <Badge status={b.status} /> },
          ]}
        />
      </Panel>
      <Panel title="My bookings per status"><StatusBars counts={counts} /></Panel>
    </section>
  );
}
