import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { RequireAuth, RequirePerm, Denied } from '../../auth/Guards.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';

vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }));

describe('Auth Guards', () => {
  it('redirects unauthenticated user to /login in RequireAuth', () => {
    useAuth.mockReturnValue({ user: null, can: () => false });

    render(
      <MemoryRouter initialEntries={['/bookings']}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/bookings" element={<RequireAuth><div>Bookings Content</div></RequireAuth>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('renders children when authenticated in RequireAuth', () => {
    useAuth.mockReturnValue({ user: { username: 'admin', role: 'ADMIN' }, can: () => true });

    render(
      <MemoryRouter>
        <RequireAuth><div>Protected Area</div></RequireAuth>
      </MemoryRouter>
    );

    expect(screen.getByText('Protected Area')).toBeInTheDocument();
  });

  it('renders Denied when RequirePerm check fails', () => {
    useAuth.mockReturnValue({ user: { username: 'artist', role: 'ARTIST' }, can: () => false });

    render(
      <MemoryRouter>
        <RequirePerm action="view:users"><div>Secret Users</div></RequirePerm>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(screen.queryByText('Secret Users')).not.toBeInTheDocument();
  });
});
