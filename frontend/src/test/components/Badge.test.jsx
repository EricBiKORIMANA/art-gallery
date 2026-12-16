import { render, screen } from '@testing-library/react';
import Badge from '../../components/Badge.jsx';

describe('Badge', () => {
  it('renders the status text and variant class', () => {
    render(<Badge status="ACCEPTED" />);
    const badge = screen.getByText('ACCEPTED');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('bg-[#def2ef]');
  });

  it('handles unknown status gracefully', () => {
    render(<Badge status="CUSTOM_STATE" />);
    expect(screen.getByText('CUSTOM_STATE')).toBeInTheDocument();
  });
});
