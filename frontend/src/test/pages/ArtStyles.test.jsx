import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import ArtStyles from '../../pages/ArtStyles.jsx';
import { call } from '../../api.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useNotify } from '../../notify.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }));
vi.mock('../../notify.js', () => ({ useNotify: vi.fn() }));

describe('ArtStyles page', () => {
  const showMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ can: () => true });
    useNotify.mockReturnValue(showMock);
  });

  it('loads art styles and filters unused art styles via toolbar', async () => {
    const user = userEvent.setup();
    call.mockImplementation(async (_method, url) => {
      if (url === '/api/art-styles/all') {
        return { status: 200, data: [{ id: '1', name: 'Painting' }, { id: '2', name: 'Sculpture' }] };
      }
      if (url === '/api/art-styles/unused') {
        return { status: 200, data: [{ id: '2', name: 'Sculpture' }] };
      }
      return { status: 404, data: 'Not found' };
    });

    render(<ArtStyles />);
    expect(await screen.findByText('Painting')).toBeInTheDocument();
    expect(screen.getByText('Sculpture')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Unused art styles' }));

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('get', '/api/art-styles/unused');
    });
    expect(screen.queryByText('Painting')).not.toBeInTheDocument();
    expect(screen.getByText('Sculpture')).toBeInTheDocument();
    expect(showMock).toHaveBeenCalledWith({
      status: 200,
      data: '1 art style(s) that no curator holds',
    });
  });
});
