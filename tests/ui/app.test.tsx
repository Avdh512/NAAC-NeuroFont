import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../src/App';

beforeEach(() => {
  window.location.hash = '#/';
});

describe('NeuroFont app', () => {
  it('renders the landing page and navigates to the analyzer', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Type it\.\s*Hand it in\./i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Analyzer' }));

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /A score you can argue with/i },
        { timeout: 8000 },
      ),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: /Reading ease/i }, { timeout: 8000 }),
    ).toBeInTheDocument();
  });

  it('opens the accessibility panel and applies high contrast', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /Accessibility and reading comfort settings/i }),
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Make the interface yours/i })).toBeInTheDocument();

    await user.click(screen.getByRole('switch', { name: /High contrast/i }));
    expect(document.documentElement.dataset.contrast).toBe('high');

    await user.click(screen.getByRole('switch', { name: /Reduce motion/i }));
    expect(document.documentElement.dataset.motion).toBe('reduced');
  });

  it('switches the hero specimen between handwriting output and reading mode', async () => {
    const user = userEvent.setup();
    render(<App />);

    const handwriting = screen.getByRole('button', { name: 'Handwriting' });
    const reading = screen.getByRole('button', { name: 'Reading' });
    expect(handwriting).toHaveAttribute('aria-pressed', 'true');
    expect(reading).toHaveAttribute('aria-pressed', 'false');

    await user.click(reading);
    expect(reading).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'NeuroFont Reading' })).toBeInTheDocument();
  });
});
