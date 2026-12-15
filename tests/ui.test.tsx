import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/components/ui/chart', () => ({
  ChartContainer: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  ChartTooltip: () => null,
  ChartTooltipContent: () => null,
}));

vi.mock('recharts', () => ({
  CartesianGrid: () => null,
  Line: () => null,
  LineChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  XAxis: () => null,
  YAxis: () => null,
}));

import { ScoutApp } from '@/components/scout-app';

describe('Scout interface', () => {
  it('keeps the synthetic boundary visible and searches normalized cards', async () => {
    const user = userEvent.setup();
    render(<ScoutApp />);

    expect(
      screen.getByText(/Every listing, sale, seller, and marketplace/)
        .textContent,
    ).toMatch(/fictional synthetic/);
    expect(screen.getByRole('button', { name: 'How it works' })).toBeDefined();
    const hint = () => screen.queryByText(/Unapplied filters/);
    const cgc = screen.getByRole('button', { name: 'CGC 10' });
    expect(hint()).toBeNull();
    await user.click(cgc);
    expect(hint()).not.toBeNull();
    expect(screen.getAllByTestId('listing-card')).toHaveLength(6);
    await user.click(screen.getByRole('button', { name: 'All tiers' }));
    expect(hint()).toBeNull();
    await user.click(cgc);
    await user.click(screen.getByRole('button', { name: /Search market/ }));
    expect(hint()).toBeNull();
    const cards = screen.getAllByTestId('listing-card');
    expect(cards).toHaveLength(2);
    for (const card of cards) expect(card.textContent).toContain('CGC 10');

    expect(screen.getByText(/To clear the tier, choose All tiers/)).toBeDefined();
    await user.click(screen.getByRole('button', { name: 'All tiers' }));
    expect(hint()).not.toBeNull();
    await user.click(screen.getByTestId('search-submit'));
    expect(screen.getAllByTestId('listing-card')).toHaveLength(6);
    expect(screen.getByText(/Choose a tier, then search/)).toBeDefined();

    const input = screen.getByTestId('search-input');
    await user.clear(input);
    await user.type(input, 'Volt Lynx PSA 10');
    await user.click(screen.getByTestId('search-submit'));

    expect((await screen.findAllByText('Volt Lynx')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('PSA 10').length).toBeGreaterThan(0);
  });
});
