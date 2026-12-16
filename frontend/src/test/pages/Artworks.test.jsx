import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Artworks from '../../pages/Artworks.jsx';
import { call } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }));
vi.mock('../../notify.js', () => ({ useNotify: vi.fn() }));

describe('Artworks page', () => {
  const showMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNotify.mockReturnValue(showMock);
  });

  it('loads exhibited bookings and artists, saves an artwork, and lists artist artworks', async () => {
    const user = userEvent.setup();
    useAuth.mockReturnValue({
      user: { username: 'curator1', role: 'CURATOR' },
      can: (perm) => perm === 'artwork:write',
    });

    const artworksList = [
      { id: 'art1', cataloguedDate: '2026-12-02', title: 'Morning Mist', description: 'Acrylic', priceRwf: 150000, exhibitionBooking: { theme: 'Kigali Horizons' } },
    ];

    call.mockImplementation(async (method, url, body) => {
      if (url === '/api/exhibition-bookings/by-status') {
        return {
          status: 200,
          data: [{ id: 'b1', exhibitionDate: '2026-12-01', theme: 'Kigali Horizons', artist: { firstName: 'Eric', lastName: 'Bikorimana' } }],
        };
      }
      if (url === '/api/artists/all') {
        return { status: 200, data: [{ id: 'a1', firstName: 'Eric', lastName: 'Bikorimana', artistCode: 'ART-0088' }] };
      }
      if (url === '/api/displayed-artworks/artist/ART-0088') {
        return { status: 200, data: [...artworksList] };
      }
      if (method === 'post' && url === '/api/displayed-artworks/save') {
        artworksList.push({
          id: 'art2',
          cataloguedDate: '2026-12-03',
          ...body,
          exhibitionBooking: { theme: 'Kigali Horizons' },
        });
        return { status: 201, data: 'Artwork saved' };
      }
      return { status: 404, data: 'Not found' };
    });

    render(
      <MemoryRouter>
        <Artworks />
      </MemoryRouter>
    );

    const selects = await screen.findAllByRole('combobox');
    await user.selectOptions(selects[1], 'ART-0088');
    expect(await screen.findByText('Morning Mist')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Exhibited booking'), 'b1');
    await user.type(screen.getByLabelText('Title'), 'Red Clay');
    await user.type(screen.getByLabelText('Description'), 'Sculpture');
    await user.type(screen.getByLabelText('Price (RWF)'), '300000');
    await user.click(screen.getByRole('button', { name: 'Save artwork' }));

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith(
        'post',
        '/api/displayed-artworks/save',
        { title: 'Red Clay', description: 'Sculpture', priceRwf: 300000 },
        { exhibitionBookingId: 'b1' }
      );
    });
    expect(await screen.findByText('Red Clay')).toBeInTheDocument();
  });
});
