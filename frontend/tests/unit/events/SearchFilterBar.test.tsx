import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchFilterBar } from '../../../src/presentation/components/SearchFilterBar';

describe('SearchFilterBar', () => {
  it('submits multi-criteria search filters to onSearch', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchFilterBar onSearch={onSearch} onReset={vi.fn()} />);

    await user.type(screen.getByLabelText(/event name/i), 'Electric');
    await user.type(screen.getByLabelText(/venue/i), 'Arena');
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert');
    await user.type(screen.getByLabelText(/min price/i), '20');
    await user.type(screen.getByLabelText(/max price/i), '120');

    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Electric',
        venue: 'Arena',
        category: 'concert',
        minPrice: '20',
        maxPrice: '120',
      })
    );
  });
});
