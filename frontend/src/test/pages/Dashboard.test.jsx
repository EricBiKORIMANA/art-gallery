import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Dashboard from '../../pages/Dashboard.jsx';
import { call } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }));
vi.mock('../../notify.js', () => ({ useNotify: vi.fn() }));

describe('Dashboard and role dashboards', () => {
  const showMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNotify.mockReturnValue(showMock);
  });

  it('renders AdminDashboard for ADMIN role', async () => {
    useAuth.mockReturnValue({ user: { username: 'admin', role: 'ADMIN' } });
    call.mockImplementation(async (_method, url) => {
      if (url === '/api/dashboard/summary') {
        return {
          status: 200,
          data: { artists: 8, curators: 4, freeExhibitionHalls: 2, bookingsToday: 1, proposed: 3, displayedArtworks: 15 },
        };
      }
      if (url === '/api/exhibition-bookings/stats/by-status') {
        return { status: 200, data: [['PROPOSED', 3]] };
      }
      if (url === '/api/users/all') {
        return {
          status: 200,
          data: [
            { id: '1', role: 'ADMIN' },
            { id: '2', role: 'CURATOR' },
            { id: '3', role: 'ARTIST' },
          ],
        };
      }
      return { status: 404, data: 'Not found' };
    });

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'The gallery today' })).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
  });

  it('renders CuratorDashboard for CURATOR role', async () => {
    useAuth.mockReturnValue({ user: { username: 'claire', role: 'CURATOR', curatorId: 'c1' } });
    call.mockImplementation(async (_method, url) => {
      if (url === '/api/curators/c1') {
        return {
          status: 200,
          data: {
            id: 'c1',
            firstName: 'Claire',
            exhibitionHall: { hallNumber: 1, name: 'Main Hall' },
            artStyles: [{ id: 's1', name: 'Painting' }],
          },
        };
      }
      if (url === '/api/exhibition-bookings/all') {
        return {
          status: 200,
          data: [
            {
              id: 'b1',
              exhibitionDate: '2027-02-10',
              theme: 'Kigali Vision',
              status: 'PROPOSED',
              artist: { firstName: 'Eric', lastName: 'Bikorimana' },
              curator: { id: 'c1' },
            },
          ],
        };
      }
      return { status: 404, data: 'Not found' };
    });

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'Welcome, Claire' })).toBeInTheDocument();
    expect(screen.getByText('Kigali Vision')).toBeInTheDocument();
  });

  it('renders ArtistDashboard for ARTIST role', async () => {
    useAuth.mockReturnValue({ user: { username: 'eric', role: 'ARTIST', artistCode: 'ART-0088' } });
    call.mockImplementation(async (_method, url) => {
      if (url === '/api/exhibition-bookings/all') {
        return {
          status: 200,
          data: [
            {
              id: 'b1',
              exhibitionDate: '2027-03-01',
              theme: 'Sunrise Series',
              status: 'ACCEPTED',
              artist: { artistCode: 'ART-0088' },
              curator: { firstName: 'Claire', lastName: 'Uwase' },
            },
          ],
        };
      }
      if (url === '/api/displayed-artworks/artist/ART-0088') {
        return {
          status: 200,
          data: [{ id: 'w1', cataloguedDate: '2026-12-01', title: 'Dawn', priceRwf: 120000 }],
        };
      }
      return { status: 404, data: 'Not found' };
    });

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'My exhibitions' })).toBeInTheDocument();
    expect(screen.getByText('Sunrise Series')).toBeInTheDocument();
    expect(screen.getAllByText('120,000 RWF')).toHaveLength(2);
  });
});
