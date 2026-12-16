import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useNotify } from '../notify.js';
import MiniTable from '../components/MiniTable.jsx';
import { API, call, money, personName } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Button, Input, Select } from '../components/ui.jsx';

const blank = { title: '', description: '', priceRwf: '' };

export default function Artworks() {
  const { user, can } = useAuth();
  const canWrite = can('artwork:write');
  const isArtist = user.role === 'ARTIST';
  const [params] = useSearchParams();
  const [exhibited, setExhibited] = useState([]);
  const [artists, setArtists] = useState([]);
  const [bookingId, setBookingId] = useState(params.get('booking') || '');
  const [artistCode, setArtistCode] = useState('');
  const [form, setForm] = useState(blank);
  const [rows, setRows] = useState([]);
  const show = useNotify();

  useEffect(() => {
    (async () => {
      const b = await call('get', API.bookingsByStatus, null, { status: 'EXHIBITED' });
      const a = await call('get', `/api/${API.artists}/all`);
      if (b.status === 200) setExhibited(b.data);
      if (a.status === 200) {
        const mine = isArtist ? a.data.filter((x) => x.artistCode === user.artistCode) : a.data;
        setArtists(mine);
        if (isArtist && mine[0]) loadArtist(mine[0].artistCode);
      }
    })();
  }, []);

  const loadArtist = async (code) => {
    setArtistCode(code);
    if (!code) return setRows([]);
    const r = await call('get', API.artworksOfArtist(code));
    if (r.status === 200) setRows(r.data);
    else show(r);
  };

  const save = async (e) => {
    e.preventDefault();
    const r = await call(
      'post', API.artworkSave,
      { title: form.title, description: form.description, priceRwf: Number(form.priceRwf) },
      { exhibitionBookingId: bookingId }
    );
    show(r);
    if (r.status === 201) {
      setForm(blank);
      if (artistCode) loadArtist(artistCode);
    }
  };

  const remove = async (row) => {
    if (!window.confirm('Delete this displayed artwork?')) return;
    show(await call('delete', API.artworkDelete(row.id)));
    loadArtist(artistCode);
  };

  return (
    <section>
      <header className="mb-5">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Displayed Artworks</h1>
        <p className="mt-1 text-muted max-w-prose">Once an exhibition booking is EXHIBITED, the curator records the artworks that were shown.</p>
      </header>

      {canWrite && (
      <form className="bg-card border border-line rounded-md p-4 mb-4" onSubmit={save}>
        <h2 className="font-serif text-lg font-semibold mb-3">Catalogue an artwork</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
          <label className="flex flex-col gap-1 text-sm text-muted">
            <span>Exhibited booking</span>
            <Select value={bookingId} onChange={(e) => setBookingId(e.target.value)} required>
              <option value="">Choose...</option>
              {exhibited.map((b) => (
                <option key={b.id} value={b.id}>{b.exhibitionDate} - {personName(b.artist)} - {b.theme}</option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-muted"><span>Title</span>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </label>
          <label className="flex flex-col gap-1 text-sm text-muted"><span>Description</span>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </label>
          <label className="flex flex-col gap-1 text-sm text-muted"><span>Price (RWF)</span>
            <Input type="number" min="0" value={form.priceRwf} onChange={(e) => setForm({ ...form, priceRwf: e.target.value })} required />
          </label>
        </div>
        <div className="mt-4 flex gap-2"><Button variant="primary" type="submit">Save artwork</Button></div>
      </form>
      )}

      <div className="bg-card border border-line rounded-md p-4 mb-4">
        <div className="flex flex-wrap items-center gap-2 my-0.5">
          <strong>Artwork history of an artist:</strong>
          <Select value={artistCode} onChange={(e) => loadArtist(e.target.value)}>
            <option value="">Choose an artist...</option>
            {artists.map((a) => <option key={a.id} value={a.artistCode}>{personName(a)} ({a.artistCode})</option>)}
          </Select>
        </div>
        <MiniTable
          empty="Choose an artist to see the displayed artworks (newest first)."
          rows={rows}
          columns={[
            { label: 'Catalogued', render: (r) => r.cataloguedDate },
            { label: 'Title', render: (r) => r.title },
            { label: 'Description', render: (r) => r.description },
            { label: 'Price', render: (r) => money(r.priceRwf) },
            { label: 'Exhibition', render: (r) => r.exhibitionBooking?.theme },
            ...(canWrite ? [{ label: '', render: (r) => <Button variant="linkDanger" onClick={() => remove(r)}>Delete</Button> }] : []),
          ]}
        />
      </div>
    </section>
  );
}
