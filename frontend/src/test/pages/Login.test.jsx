import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import Login from '../../pages/Login.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';

vi.mock('../../auth/AuthContext.jsx', () => ({
  AUTH_MODE: 'api',
  useAuth: vi.fn(),
}));

describe('Login page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login form and submits credentials', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValue({ ok: true });
    useAuth.mockReturnValue({ user: null, login: loginMock });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<div>Home Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('Username'), 'eric');
    await user.type(screen.getByLabelText('Password'), 'pass123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith('eric', 'pass123');
    });
  });

  it('displays error message when login fails', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValue({ ok: false, message: 'Invalid credentials' });
    useAuth.mockReturnValue({ user: null, login: loginMock });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText('Username'), 'bad');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
  });

  it('redirects authenticated user to their home page', () => {
    useAuth.mockReturnValue({ user: { username: 'admin', role: 'ADMIN' }, login: vi.fn() });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<div>Admin Home</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Admin Home')).toBeInTheDocument();
  });
});
