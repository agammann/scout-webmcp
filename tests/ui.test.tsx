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

import { ScoutApp, formatAlertCount, formatPhotoCount } from '@/components/scout-app';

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

    await user.click(screen.getByRole('button', { name: 'All tiers' }));
    expect(hint()).not.toBeNull();
    expect(screen.getAllByTestId('listing-card')).toHaveLength(2);
    await user.click(cgc);
    await user.click(screen.getByRole('button', { name: 'Clear tier' }));
    expect(hint()).toBeNull();
    expect(
      screen.getByRole('button', { name: 'All tiers', pressed: true }),
    ).toBe(document.activeElement);
    expect(screen.queryByRole('button', { name: 'Clear tier' })).toBeNull();
    expect(screen.getAllByTestId('listing-card')).toHaveLength(6);
    expect(screen.getByText(/Choose a tier, then search/)).toBeDefined();

    const input = screen.getByTestId('search-input');
    await user.clear(input);
    await user.type(input, 'Volt Lynx PSA 10');
    await user.click(screen.getByTestId('search-submit'));

    expect((await screen.findAllByText('Volt Lynx')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('PSA 10').length).toBeGreaterThan(0);
  });

  it('explains exact identity and opens matching synthetic listings', async () => {
    const user = userEvent.setup();
    render(<ScoutApp />);
    const alerts = screen.getAllByTestId('listing-card').map(card => card.textContent ?? '');
    expect(formatPhotoCount(0)).toBe('0 photos');
    expect(formatPhotoCount(1)).toBe('1 photo');
    expect(formatPhotoCount(8)).toBe('8 photos');
    expect(alerts.some(text => text.includes('1 photo ·'))).toBe(true);
    expect(alerts.some(text => text.includes('1 photos ·'))).toBe(false);
    expect(formatAlertCount(1)).toBe('1 alert');
    expect(formatAlertCount(0)).toBe('0 alerts');
    expect(formatAlertCount(2)).toBe('2 alerts');
    expect(alerts.some(text => /\b1 alerts\b/.test(text))).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Challenge: PSA 10' }));
    expect(screen.getByText(/Not an exact match/)).toBeDefined();
    await user.click(screen.getByRole('button', { name: 'Challenge: CGC 10' }));
    expect(screen.getByText(/Correct. Match the exact card identity/)).toBeDefined();
    await user.click(screen.getByRole('button', { name: 'Inspect the matching listings' }));
    expect(screen.getByTestId('applied-filters').textContent).toMatch(/CGC/);
    expect(screen.getAllByTestId('listing-card')).toHaveLength(2);
  });

  it('applies and clears the grade used by a sample search', async () => {
    const user = userEvent.setup();
    render(<ScoutApp />);

    await user.click(screen.getByRole('button', { name: 'Ember Dragon ex CGC 10' }));
    expect(screen.getByDisplayValue('Ember Dragon ex')).toBe(screen.getByTestId('search-input'));
    expect(screen.getByRole('button', { name: 'CGC 10', pressed: true })).toBeDefined();
    expect(screen.getByTestId('applied-filters').textContent).toBe(
      'Applied filters: GRADED · CGC · grade 10.',
    );
    expect(screen.getAllByTestId('listing-card')).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: 'Clear tier' }));
    expect(screen.getByDisplayValue('Ember Dragon ex')).toBe(screen.getByTestId('search-input'));
    expect(screen.getByTestId('applied-filters').textContent).toMatch(/all tiers/);
    expect(screen.getAllByTestId('listing-card')).toHaveLength(6);
  });

  it('clears only the applied tier, preserving query keywords and buyer criteria', async () => {
    const user = userEvent.setup();
    render(<ScoutApp />);

    const input = screen.getByTestId('search-input');
    await user.clear(input);
    await user.type(input, 'Volt Lynx PSA 10');
    await user.type(screen.getByLabelText('Max total $'), '500');
    await user.click(screen.getByRole('button', { name: 'Raw' }));
    await user.click(screen.getByTestId('search-submit'));
    expect(screen.getByTestId('empty-results')).toBeDefined();

    await user.click(screen.getByRole('button', { name: 'Clear tier' }));
    expect(screen.getByDisplayValue('Volt Lynx PSA 10')).toBe(input);
    expect(screen.getByTestId('applied-filters').textContent).toBe(
      'Applied filters: up to $500.00.',
    );
    expect(screen.getByTestId('listing-card').textContent).toContain('PSA 10');
  });
});
