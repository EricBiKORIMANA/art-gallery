import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import CrudPage from '../../components/CrudPage.jsx';
import { call } from '../../api.js';
import { useNotify } from '../../notify.js';

vi.mock('../../api.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, call: vi.fn() };
});

vi.mock('../../notify.js', () => ({ useNotify: vi.fn() }));

describe('CrudPage', () => {
  const showMock = vi.fn();

  const baseProps = {
    title: 'Art Styles',
    intro: 'Manage art styles',
    path: 'art-styles',
    blank: { name: '' },
    fields: [{ name: 'name', label: 'Name' }],
    columns: [{ label: 'Name', render: (r) => r.name }],
    toBody: (f) => ({ name: f.name }),
    toForm: (r) => ({ name: r.name }),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    useNotify.mockReturnValue(showMock);
    window.scrollTo = vi.fn();
  });

  it('loads and displays rows on mount', async () => {
    call.mockResolvedValue({
      status: 200,
      data: [{ id: '1', name: 'Abstract' }],
    });

    render(<CrudPage {...baseProps} />);

    expect(await screen.findByText('Abstract')).toBeInTheDocument();
    expect(call).toHaveBeenCalledWith('get', '/api/art-styles/all');
  });

  it('creates a new record and reloads rows', async () => {
    const user = userEvent.setup();
    let rows = [];
    call.mockImplementation(async (method, url, body) => {
      if (method === 'get' && url === '/api/art-styles/all') return { status: 200, data: [...rows] };
      if (method === 'post' && url === '/api/art-styles/save') {
        rows = [{ id: '2', name: body.name }];
        return { status: 201, data: 'Saved' };
      }
      return { status: 404, data: 'Not found' };
    });

    render(<CrudPage {...baseProps} />);
    await screen.findByText('No records to show.');

    await user.type(screen.getByLabelText('Name'), 'Imigongo');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('post', '/api/art-styles/save', { name: 'Imigongo' });
    });
    expect(await screen.findByText('Imigongo')).toBeInTheDocument();
    expect(showMock).toHaveBeenCalledWith({ status: 201, data: 'Saved' });
  });

  it('edits an existing record and cancels edit mode', async () => {
    const user = userEvent.setup();
    call.mockResolvedValue({
      status: 200,
      data: [{ id: '10', name: 'Painting' }],
    });

    render(<CrudPage {...baseProps} />);
    await screen.findByText('Painting');

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.getByRole('heading', { name: 'Edit record' })).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveValue('Painting');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('heading', { name: 'Add a record' })).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveValue('');
  });

  it('updates an existing record via PUT', async () => {
    const user = userEvent.setup();
    let rows = [{ id: '10', name: 'Painting' }];
    call.mockImplementation(async (method, url, body) => {
      if (method === 'get' && url === '/api/art-styles/all') return { status: 200, data: [...rows] };
      if (method === 'put' && url === '/api/art-styles/update/10') {
        rows = [{ id: '10', name: body.name }];
        return { status: 200, data: 'Updated' };
      }
      return { status: 404, data: 'Not found' };
    });

    render(<CrudPage {...baseProps} />);
    await screen.findByText('Painting');

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const input = screen.getByLabelText('Name');
    await user.clear(input);
    await user.type(input, 'Modern Painting');
    await user.click(screen.getByRole('button', { name: 'Update' }));

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('put', '/api/art-styles/update/10', { name: 'Modern Painting' });
    });
    expect(await screen.findByText('Modern Painting')).toBeInTheDocument();
  });

  it('deletes a record when confirmed', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    let rows = [{ id: '10', name: 'Painting' }];
    call.mockImplementation(async (method, url) => {
      if (method === 'get' && url === '/api/art-styles/all') return { status: 200, data: [...rows] };
      if (method === 'delete' && url === '/api/art-styles/delete/10') {
        rows = [];
        return { status: 200, data: 'Deleted' };
      }
      return { status: 404, data: 'Not found' };
    });

    render(<CrudPage {...baseProps} />);
    await screen.findByText('Painting');

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(call).toHaveBeenCalledWith('delete', '/api/art-styles/delete/10');
    });
    expect(await screen.findByText('No records to show.')).toBeInTheDocument();
  });

  it('respects permissions flags', async () => {
    call.mockResolvedValue({ status: 200, data: [{ id: '1', name: 'Sculpture' }] });

    render(
      <CrudPage
        {...baseProps}
        perms={{ create: false, edit: false, delete: false }}
      />
    );

    expect(await screen.findByText('Sculpture')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Add a record' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });
});
