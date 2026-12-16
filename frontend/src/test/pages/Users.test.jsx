import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import Users from '../../pages/Users.jsx';
import { call } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }));
vi.mock('../../notify.js', () => ({ useNotify: vi.fn() }));

describe('Users page', () => {
  const showMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNotify.mockReturnValue(showMock);
    useAuth.mockReturnValue({
      user: { username: 'admin', role: 'ADMIN' },
      can: () => true,
    });
  });

  it('renders users table with linked artist/curator info and current user indicator', async () => {
    call.mockImplementation(async (_method, url) => {
      if (url === '/api/artists/all') {
        return { status: 200, data: [{ id: 'a1', firstName: 'Eric', lastName: 'Bikorimana', artistCode: 'ART-0088' }] };
      }
      if (url === '/api/curators/all') {
        return { status: 200, data: [{ id: 'c1', firstName: 'Claire', lastName: 'Uwase' }] };
      }
      if (url === '/api/users/all') {
        return {
          status: 200,
          data: [
            { id: 'u1', username: 'admin', role: 'ADMIN', enabled: true },
            { id: 'u2', username: 'artist1', role: 'ARTIST', enabled: false, artistId: 'a1', artistCode: 'ART-0088' },
            { id: 'u3', username: 'curator1', role: 'CURATOR', enabled: true, curatorId: 'c1' },
          ],
        };
      }
      return { status: 404, data: 'Not found' };
    });

    render(<Users />);

    expect(await screen.findByText('admin')).toBeInTheDocument();
    expect(screen.getByText('(you)')).toBeInTheDocument();
    expect(screen.getByText('Blocked')).toBeInTheDocument();
    expect(screen.getByText('Artist ART-0088')).toBeInTheDocument();
    expect(screen.getByText('Curator Claire Uwase')).toBeInTheDocument();
  });
});
