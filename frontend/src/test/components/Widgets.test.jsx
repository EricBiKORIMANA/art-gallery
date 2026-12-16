import { render, screen } from '@testing-library/react';
import {
  STATUSES,
  countByStatus,
  PageHead,
  Cards,
  StatCard,
  Panel,
  StatusBars,
} from '../../components/Widgets.jsx';

describe('Widgets', () => {
  it('counts bookings by status accurately', () => {
    const counts = countByStatus([
      { status: 'PROPOSED' },
      { status: 'PROPOSED' },
      { status: 'ACCEPTED' },
      { status: 'EXHIBITED' },
      { status: 'DECLINED' },
    ]);
    expect(counts).toEqual({
      PROPOSED: 2,
      ACCEPTED: 1,
      EXHIBITED: 1,
      DECLINED: 1,
    });
  });

  it('renders PageHead with title and optional description', () => {
    render(<PageHead title="Overview" text="Gallery summary" />);
    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByText('Gallery summary')).toBeInTheDocument();
  });

  it('renders StatCard with value or fallback dash', () => {
    render(
      <Cards>
        <StatCard label="Artists" value={12} />
        <StatCard label="Missing" />
      </Cards>
    );
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('Artists')).toBeInTheDocument();
    expect(screen.getByText('-')).toBeInTheDocument();
    expect(screen.getByText('Missing')).toBeInTheDocument();
  });

  it('renders Panel with title, action, and children', () => {
    render(
      <Panel title="Recent Items" action={<button type="button">View all</button>}>
        <div>Panel content</div>
      </Panel>
    );
    expect(screen.getByRole('heading', { name: 'Recent Items' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View all' })).toBeInTheDocument();
    expect(screen.getByText('Panel content')).toBeInTheDocument();
  });

  it('renders StatusBars for all statuses and counts', () => {
    render(<StatusBars counts={{ PROPOSED: 3, ACCEPTED: 1, EXHIBITED: 0, DECLINED: 2 }} />);
    STATUSES.forEach((status) => {
      expect(screen.getByText(status)).toBeInTheDocument();
    });
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });
});
