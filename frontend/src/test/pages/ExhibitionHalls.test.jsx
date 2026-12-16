import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import ExhibitionHalls from '../../pages/ExhibitionHalls.jsx';
import { call } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }));
vi.mock('../../notify.js', () => ({ useNotify: vi.fn() }));

describe('ExhibitionHalls page', () => {
  const showMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ can: () => true });
    useNotify.mockReturnValue(showMock);
  });

  it('loads halls and filters free halls', async () => {
    const user = userEvent.setup();
    call.mockImplementation(async (_method, url) => {
      if (url === '/api/exhibition-halls/all') {
        return {
          status: 200,
          data: [
            { id: 'h1', hallNumber: 1, name: 'Main Hall' },
            { id: 'h2', hallNumber: 2, name: 'Kacyiru Room' },
          ],
        };
      }
      if (url === '/api/exhibition-halls/free') {
        return { status: 200, data: [{ id: 'h2', hallNumber: 2, name: 'Kacyiru Room' }] };
      }
      return { status: 404, data: 'Not found' };
    });

    render(<ExhibitionHalls />);
    expect(await screen.findByText('Main Hall')).toBeInTheDocument();
    expect(screen.getByText('Kacyiru Room')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Free halls' }));

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('get', '/api/exhibition-halls/free');
    });
    expect(screen.queryByText('Main Hall')).not.toBeInTheDocument();
    expect(screen.getByText('Kacyiru Room')).toBeInTheDocument();
  });
});
