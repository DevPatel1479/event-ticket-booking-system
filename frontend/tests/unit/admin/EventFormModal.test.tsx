import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EventFormModal } from '../../../src/presentation/components/EventFormModal';

describe('EventFormModal', () => {
  it('submits new event payload to onSubmit in create mode', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<EventFormModal onSubmit={onSubmit} onClose={vi.fn()} />);

    await user.type(screen.getByLabelText(/event code/i), 'CONF-2027-99');
    await user.type(screen.getByLabelText(/event name/i), 'Dev Summit');
    await user.type(screen.getByLabelText(/venue/i), 'Grand Hall');
    await user.selectOptions(screen.getByLabelText(/category/i), 'conference');
    await user.type(screen.getByLabelText(/date & time/i), '2027-06-15T18:30');
    await user.type(screen.getByLabelText(/ticket price/i), '99.5');
    await user.type(screen.getByLabelText(/seats available/i), '120');

    await user.click(screen.getByRole('button', { name: /create event/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        eventCode: 'CONF-2027-99',
        name: 'Dev Summit',
        venue: 'Grand Hall',
        category: 'conference',
        dateTime: new Date('2027-06-15T18:30').toISOString(),
        ticketPrice: 99.5,
        seatsAvailable: 120,
      });
    });
  });
});
