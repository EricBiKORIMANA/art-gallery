import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import Curators from '../../pages/Curators.jsx';
import { call } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }));
vi.mock('../../notify.js', () => ({ useNotify: vi.fn() }));

describe('Curators page', () => {
  const showMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNotify.mockReturnValue(showMock);
    useAuth.mockReturnValue({
      user: { username: 'admin', role: 'ADMIN' },
      can: () => true,
    });
  });

  it('loads curators, halls, styles, and shows artists of a curator', async () => {
    const user = userEvent.setup();

    call.mockImplementation(async (_method, url) => {
      if (url === '/api/users/all') return { status: 200, data: [] };
      if (url === '/api/exhibition-halls/all') return { status: 200, data: [{ id: 'h1', hallNumber: 1, name: 'Main Hall' }] };
      if (url === '/api/art-styles/all') return { status: 200, data: [{ id: 's1', name: 'Painting' }] };
      if (url === '/api/curators/all') {
        return {
          status: 200,
          data: [
            {
              id: 'c1',
              firstName: 'Claire',
              lastName: 'Uwase',
              email: 'claire@gallery.rw',
              exhibitionHall: { id: 'h1', hallNumber: 1, name: 'Main Hall' },
              artStyles: [{ id: 's1', name: 'Painting' }],
            },
          ],
        };
      }
      if (url === '/api/artists/of-curator/c1') {
        return {
          status: 200,
          data: [{ id: 'a1', artistCode: 'ART-0088', firstName: 'Eric', lastName: 'Bikorimana', email: 'eric@art.rw' }],
        };
      }
      return { status: 404, data: 'Not found' };
    });

    render(<Curators />);

    expect(await screen.findByText('Claire Uwase')).toBeInTheDocument();
    expect(screen.getByText('1 - Main Hall')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Artists' }));
    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('get', '/api/artists/of-curator/c1');
    });
    expect(await screen.findByText('Eric Bikorimana')).toBeInTheDocument();
  });
});
