import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CrudPage from '../components/CrudPage.jsx';
import MiniTable from '../components/MiniTable.jsx';
import Badge from '../components/Badge.jsx';
import { API, call, personName, today } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Button, Input, Select, ui } from '../components/ui.jsx';

const STATUSES = ['PROPOSED', 'ACCEPTED', 'EXHIBITED', 'DECLINED'];
const NEXT = { PROPOSED: ['ACCEPTED', 'DECLINED'], ACCEPTED: ['EXHIBITED', 'DECLINED'] };
const LABEL = { ACCEPTED: 'Accept', DECLINED: 'Decline', EXHIBITED: 'Mark exhibited' };

function Toolbar({ setRows, load, show, setPanel, curators, canCancelDay }) {
  const [status, setStatus] = useState('PROPOSED');
  const [range, setRange] = useState({ start: '2026-10-01', end: '2026-10-31' });
  const [absent, setAbsent] = useState({ curatorId: '', date: '2026-10-20' });
  const [page, setPage] = useState(0);
  const [pageInfo, setPageInfo] = useState('');

  const list = async (r, text) => {
    if (r.status === 200) {
      setRows(r.data);
      show({ status: 200, data: `${r.data.length} ${text}` });
    } else show(r);
  };

  const loadPage = async (p) => {
    const r = await call('get', API.bookingsPage, null, { page: p, size: 5, sort: 'exhibitionDate,desc' });
    if (r.status !== 200) return show(r);
    setRows(r.data.content);
    setPage(p);
    setPageInfo(`Page ${r.data.number + 1} of ${r.data.totalPages} - ${r.data.totalElements} bookings in total`);
  };

  const stats = async () => {
    const r = await call('get', API.bookingStats);
    if (r.status !== 200) return show(r);
    setPanel({
      title: 'Exhibition bookings per status',
      body: (
        <MiniTable
          rows={r.data.map(([s, n]) => ({ s, n }))}
          columns={[
            { label: 'Status', render: (x) => <Badge status={x.s} /> },
            { label: 'Bookings', render: (x) => x.n },
          ]}
        />
      ),
    });
  };

  const cancelDay = async (e) => {
    e.preventDefault();
    show(await call('patch', API.cancelDay, null, absent));
    load();
  };

  return (
    <div className="bg-card border border-line rounded-md p-4 mb-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 my-0.5">
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </Select>
        <Button onClick={async () => list(await call('get', API.bookingsByStatus, null, { status }), `booking(s) with status ${status}`)}>By status</Button>
        <Input type="date" value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} />
        <Input type="date" value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} />
        <Button onClick={async () => list(await call('get', API.bookingsBetween, null, range), 'booking(s) in that date range')}>Date range</Button>
        <Button onClick={load}>All</Button>
        <Button onClick={stats}>Per status</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2 my-0.5">
        <Button onClick={() => loadPage(Math.max(0, page - 1))}>Previous page</Button>
        <Button onClick={() => loadPage(page + 1)}>Next page</Button>
        <Button onClick={() => loadPage(0)}>Paged view</Button>
        <span className="text-muted text-sm">{pageInfo}</span>
      </div>
      {canCancelDay && (
      <form className="flex flex-wrap items-center gap-2 my-0.5" onSubmit={cancelDay}>
        <strong>Curator absent:</strong>
        <Select value={absent.curatorId} onChange={(e) => setAbsent({ ...absent, curatorId: e.target.value })} required>
          <option value="">Curator...</option>
          {curators.map((c) => <option key={c.id} value={c.id}>{personName(c)}</option>)}
        </Select>
        <Input type="date" value={absent.date} onChange={(e) => setAbsent({ ...absent, date: e.target.value })} required />
        <Button variant="danger" type="submit">Cancel that day</Button>
      </form>
      )}
    </div>
  );
}

export default function Bookings() {
  const { user, can } = useAuth();
  const isArtist = user.role === 'ARTIST';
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

  const changeStatus = async (row, to, { show, load }) => {
    if (!window.confirm(`Change status from ${row.status} to ${to}?`)) return;
    show(await call('patch', API.bookingStatus(row.id), null, { status: to }));
    load();
  };

  return (
    <CrudPage
      title="Exhibition Bookings"
      intro="An artist proposes a dated booking handled by a curator. A new booking always starts as PROPOSED."
      perms={{ create: can('create:bookings'), edit: can('edit:bookings'), delete: can('delete:bookings') }}
      rowFilter={isArtist ? (b) => b.artist?.artistCode === user.artistCode : undefined}
      path={API.bookings}
      blank={{ exhibitionDate: '', theme: '', artist: '', curator: '' }}
      fields={(editId) => [
        { name: 'exhibitionDate', label: 'Exhibition date', type: 'date', min: editId ? undefined : today() },
        { name: 'theme', label: 'Theme' },
        { name: 'artist', label: 'Artist', type: 'select', options: artists.filter((a) => !isArtist || a.artistCode === user.artistCode).map((a) => ({ value: a.id, label: `${personName(a)} (${a.artistCode})` })) },
        { name: 'curator', label: 'Curator', type: 'select', options: curators.map((c) => ({ value: c.id, label: personName(c) })) },
      ]}
      columns={[
        { label: 'Date', render: (r) => r.exhibitionDate },
        { label: 'Theme', render: (r) => r.theme },
        { label: 'Artist', render: (r) => personName(r.artist) },
        { label: 'Curator', render: (r) => personName(r.curator) },
        { label: 'Status', render: (r) => <Badge status={r.status} /> },
      ]}
      toBody={(f) => ({
        exhibitionDate: f.exhibitionDate,
        theme: f.theme,
        status: 'PROPOSED',
        artist: { id: f.artist },
        curator: { id: f.curator },
      })}
      toForm={(r) => ({
        exhibitionDate: r.exhibitionDate, theme: r.theme,
        artist: r.artist ? r.artist.id : '', curator: r.curator ? r.curator.id : '',
      })}
      toolbar={(ctx) => <Toolbar {...ctx} curators={curators} canCancelDay={can('booking:cancelDay')} />}
      rowActions={(row, ctx) => (
        <>
          {can('booking:status') && (NEXT[row.status] || []).map((to) => (
            <Button variant="link" key={to} onClick={() => changeStatus(row, to, ctx)}>{LABEL[to]}</Button>
          ))}
          {row.status === 'EXHIBITED' && can('artwork:write') && (
            <Link className={ui.link} to={`/artworks?booking=${row.id}`}>Catalogue</Link>
          )}
        </>
      )}
    />
  );
}
