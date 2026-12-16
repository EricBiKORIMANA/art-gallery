import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import AccountForm from '../../components/AccountForm.jsx';
import { call } from '../../api.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

describe('AccountForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits ARTIST account payload and invokes onCreated on 201', async () => {
    const user = userEvent.setup();
    const show = vi.fn();
    const onCreated = vi.fn();
    call.mockResolvedValueOnce({ status: 201, data: 'Created' });

    render(
      <AccountForm
        role="ARTIST"
        linkId="artist-123"
        defaultUsername="art-0088"
        show={show}
        onCreated={onCreated}
      />
    );

    const usernameInput = screen.getByLabelText('Username');
    const passwordInput = screen.getByLabelText('Password');
    expect(usernameInput).toHaveValue('art-0088');

    await user.type(passwordInput, 'secret123');
    await user.click(screen.getByRole('button', { name: /create artist account/i }));

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('post', '/api/users/save', {
        username: 'art-0088',
        password: 'secret123',
        role: 'ARTIST',
        enabled: true,
        artistId: 'artist-123',
        curatorId: null,
      });
    });
    expect(show).toHaveBeenCalledWith({ status: 201, data: 'Created' });
    expect(onCreated).toHaveBeenCalledTimes(1);
  });

  it('submits CURATOR account payload without calling onCreated when status is not 201', async () => {
    const user = userEvent.setup();
    const show = vi.fn();
    const onCreated = vi.fn();
    call.mockResolvedValueOnce({ status: 400, data: 'Username taken' });

    render(
      <AccountForm
        role="CURATOR"
        linkId="curator-9"
        defaultUsername=""
        show={show}
        onCreated={onCreated}
      />
    );

    await user.type(screen.getByLabelText('Username'), 'claire');
    await user.type(screen.getByLabelText('Password'), 'pass123');
    await user.click(screen.getByRole('button', { name: /create curator account/i }));

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('post', '/api/users/save', {
        username: 'claire',
        password: 'pass123',
        role: 'CURATOR',
        enabled: true,
        artistId: null,
        curatorId: 'curator-9',
      });
    });
    expect(show).toHaveBeenCalledWith({ status: 400, data: 'Username taken' });
    expect(onCreated).not.toHaveBeenCalled();
  });
});
