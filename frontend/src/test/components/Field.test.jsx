import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import Field from '../../components/Field.jsx';

describe('Field', () => {
  it('renders text input and emits value changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Field
        field={{ name: 'theme', label: 'Theme', type: 'text' }}
        value="Kigali Light"
        onChange={onChange}
      />
    );
    const input = screen.getByLabelText('Theme');
    expect(input).toHaveValue('Kigali Light');
    await user.type(input, '!');
    expect(onChange).toHaveBeenCalledWith('theme', 'Kigali Light!');
  });

  it('renders select options and emits selected value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Field
        field={{
          name: 'role',
          label: 'Role',
          type: 'select',
          options: [
            { value: 'ADMIN', label: 'Admin' },
            { value: 'ARTIST', label: 'Artist' },
          ],
        }}
        value=""
        onChange={onChange}
      />
    );
    await user.selectOptions(screen.getByLabelText('Role'), 'ARTIST');
    expect(onChange).toHaveBeenCalledWith('role', 'ARTIST');
  });

  it('renders checkbox and toggles boolean value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Field
        field={{ name: 'enabled', label: 'Account enabled', type: 'checkbox' }}
        value={false}
        onChange={onChange}
      />
    );
    const box = screen.getByRole('checkbox', { name: 'Account enabled' });
    expect(box).not.toBeChecked();
    await user.click(box);
    expect(onChange).toHaveBeenCalledWith('enabled', true);
  });

  it('renders multi-select checkboxes and toggles selections', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Field
        field={{
          name: 'styles',
          label: 'Art styles',
          type: 'multi',
          options: [
            { value: 's1', label: 'Painting' },
            { value: 's2', label: 'Imigongo' },
          ],
        }}
        value={['s1']}
        onChange={onChange}
      />
    );
    const paintingBox = screen.getByRole('checkbox', { name: 'Painting' });
    const imigongoBox = screen.getByRole('checkbox', { name: 'Imigongo' });
    expect(paintingBox).toBeChecked();
    expect(imigongoBox).not.toBeChecked();

    await user.click(imigongoBox);
    expect(onChange).toHaveBeenCalledWith('styles', ['s1', 's2']);

    await user.click(paintingBox);
    expect(onChange).toHaveBeenCalledWith('styles', []);
  });

  it('renders empty state inside multi field when no options exist', () => {
    render(
      <Field
        field={{ name: 'styles', label: 'Art styles', type: 'multi', options: [] }}
        value={[]}
        onChange={vi.fn()}
      />
    );
    expect(screen.getByText('Nothing to choose from yet.')).toBeInTheDocument();
  });
});
