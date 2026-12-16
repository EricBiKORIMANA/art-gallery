import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Bookings from '../../pages/Bookings.jsx';
import { call } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }));
vi.mock('../../notify.js', () => ({ useNotify: vi.fn() }));

describe('Bookings page', () => {
  const showMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNotify.mockReturnValue(showMock);
    useAuth.mockReturnValue({
      user: { username: 'admin', role: 'ADMIN' },
      can: () => true,
    });
  });

  it('loads bookings, artists, and curators and supports status updates and stats panel', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    let bookingStatus = 'PROPOSED';

    call.mockImplementation(async (method, url, _data, params) => {
      if (url === '/api/artists/all') {
        return { status: 200, data: [{ id: 'a1', firstName: 'Eric', lastName: 'Bikorimana', artistCode: 'ART-0088' }] };
      }
      if (url === '/api/curators/all') {
        return { status: 200, data: [{ id: 'c1', firstName: 'Claire', lastName: 'Uwase' }] };
      }
      if (url === '/api/exhibition-bookings/all') {
        return {
          status: 200,
          data: [
            {
              id: 'b1',
              exhibitionDate: '2027-01-15',
              theme: 'Rwanda Modern',
              status: bookingStatus,
              artist: { id: 'a1', firstName: 'Eric', lastName: 'Bikorimana', artistCode: 'ART-0088' },
              curator: { id: 'c1', firstName: 'Claire', lastName: 'Uwase' },
            },
          ],
        };
      }
      if (method === 'patch' && url === '/api/exhibition-bookings/b1/status') {
        bookingStatus = params.status;
        return { status: 200, data: 'Updated' };
      }
      if (url === '/api/exhibition-bookings/stats/by-status') {
        return { status: 200, data: [['ACCEPTED', 1]] };
      }
      return { status: 404, data: 'Not found' };
    });

    render(
      <MemoryRouter>
        <Bookings />
      </MemoryRouter>
    );

    expect(await screen.findByText('Rwanda Modern')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Accept' }));
    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('patch', '/api/exhibition-bookings/b1/status', null, { status: 'ACCEPTED' });
    });

    await user.click(screen.getByRole('button', { name: 'Per status' }));
    expect(await screen.findByText('Exhibition bookings per status')).toBeInTheDocument();
  });
});
