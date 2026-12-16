import { render, screen } from '@testing-library/react';
import MiniTable from '../../components/MiniTable.jsx';

describe('MiniTable', () => {
  const columns = [
    { label: 'Name', render: (r) => r.name },
    { label: 'Role', render: (r) => r.role },
  ];

  it('renders custom empty message when rows array is empty', () => {
    render(<MiniTable columns={columns} rows={[]} empty="No gallery records found." />);
    expect(screen.getByText('No gallery records found.')).toBeInTheDocument();
  });

  it('renders default empty message when omitted', () => {
    render(<MiniTable columns={columns} rows={[]} />);
    expect(screen.getByText('Nothing to show.')).toBeInTheDocument();
  });

  it('renders column headers and row cells', () => {
    const rows = [
      { id: '1', name: 'Niyo', role: 'CURATOR' },
      { name: 'Kigali', role: 'ARTIST' },
    ];
    render(<MiniTable columns={columns} rows={rows} />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Role')).toBeInTheDocument();
    expect(screen.getByText('Niyo')).toBeInTheDocument();
    expect(screen.getByText('CURATOR')).toBeInTheDocument();
    expect(screen.getByText('Kigali')).toBeInTheDocument();
    expect(screen.getByText('ARTIST')).toBeInTheDocument();
  });
});
