import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import Artists from '../../pages/Artists.jsx';
import { call } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }));
vi.mock('../../notify.js', () => ({ useNotify: vi.fn() }));

describe('Artists page', () => {
  const showMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ can: () => true });
    useNotify.mockReturnValue(showMock);
  });

  it('loads artists and linked user accounts, searches by last name, and views artworks', async () => {
    const user = userEvent.setup();
    const allArtists = [
      { id: 'a1', firstName: 'Aline', lastName: 'Mukamana', artistCode: 'ART-0001', email: 'aline@art.rw', phone: '0788000001' },
      { id: 'a2', firstName: 'Eric', lastName: 'Bikorimana', artistCode: 'ART-0088', email: 'eric@art.rw', phone: '0788000002' },
    ];

    call.mockImplementation(async (_method, url, _data, params) => {
      if (url === '/api/users/all') return { status: 200, data: [{ id: 'u1', artistId: 'a1' }] };
      if (url === '/api/artists/all') return { status: 200, data: allArtists };
      if (url === '/api/artists/by-last-name') {
        return { status: 200, data: allArtists.filter((a) => a.lastName === params?.lastName) };
      }
      if (url === '/api/displayed-artworks/artist/ART-0088') {
        return {
          status: 200,
          data: [{ id: 'w1', cataloguedDate: '2026-11-10', title: 'Kigali Dusk', description: 'Oil on canvas', priceRwf: 250000 }],
        };
      }
      return { status: 404, data: 'Not found' };
    });

    render(<Artists />);

    expect(await screen.findByText('Aline')).toBeInTheDocument();
    expect(screen.getByText('Eric')).toBeInTheDocument();
    expect(screen.getByText('Has account')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create account' })).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Search by last name'), 'Bikorimana');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('get', '/api/artists/by-last-name', null, { lastName: 'Bikorimana' });
    });
    expect(screen.queryByText('Aline')).not.toBeInTheDocument();
    expect(screen.getByText('Eric')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Artworks' })[0]);

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('get', '/api/displayed-artworks/artist/ART-0088');
    });
    expect(await screen.findByText('Kigali Dusk')).toBeInTheDocument();
  });
});
