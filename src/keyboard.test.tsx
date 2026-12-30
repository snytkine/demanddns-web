import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { PHONE_QUERY } from './config/site';
import { stubMatchMedia } from './test/setup';

// WebGL does not run here: the real scene, with its button, around a stand-in for the 3D drawing.
const simulation = vi.hoisted(() => ({ toggle: vi.fn() }));
vi.mock('./three/NetworkSimulation', () => ({
  NetworkSimulation: class {
    toggle = simulation.toggle;
    play = vi.fn();
    setTheme = vi.fn();
    dispose = vi.fn();
  },
}));

function renderSite(path: string): void {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

/** Presses Tab until the focus is on the element with this role and name, as a keyboard user would. */
async function tabTo(role: 'link' | 'button' | 'searchbox', name: string | RegExp): Promise<HTMLElement> {
  for (let presses = 0; presses < 80; presses += 1) {
    await userEvent.tab();
    const focused = document.activeElement;
    const wanted = screen.queryAllByRole(role, { name }).find((element) => element === focused);
    if (wanted) return wanted;
  }
  throw new Error(`Tab never reached the ${role} ${String(name)}`);
}

/** jsdom runs no animations: ends the one that takes the old page away. */
function finishPageChange(): void {
  const page = document.querySelector('.page');
  if (page) fireEvent.animationEnd(page);
}

describe('the site from the keyboard alone', () => {
  it('skips to the content, opens another page and puts the focus on its heading', async () => {
    renderSite('/');

    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();

    await tabTo('link', 'Features');
    await userEvent.keyboard('{Enter}');
    finishPageChange();

    expect(await screen.findByRole('heading', { level: 1, name: 'Features' })).toHaveFocus();
    expect(document.title).toBe('Features — Demand DNS');
  });

  it('reaches the tabs of a phone by their short names', async () => {
    stubMatchMedia((query) => query === PHONE_QUERY);
    renderSite('/');

    await tabTo('link', 'Docs');
    await userEvent.keyboard('{Enter}');
    finishPageChange();

    expect(await screen.findByRole('heading', { level: 1, name: 'Documentation' })).toHaveFocus();
  });

  it('opens a documentation topic and a search result at their headings', async () => {
    renderSite('/documentation');

    await tabTo('link', 'Zones and records');
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 2, name: 'Zones and records' })).toHaveFocus();

    await tabTo('searchbox', /search/i);
    await userEvent.keyboard('enable https{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent(/sections? found/);
    await tabTo('link', 'Remote administration › Enable HTTPS');
    await userEvent.keyboard('{Enter}');

    expect(screen.getByRole('heading', { level: 3, name: 'Enable HTTPS' })).toHaveFocus();
  });

  it('opens a screenshot at full size, keeps Tab inside, and comes back on Escape', async () => {
    renderSite('/features');

    const enlarge = await tabTo('button', /^Enlarge the screenshot/);
    await userEvent.keyboard('{Enter}');
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveFocus();
    await userEvent.tab();
    expect(close).toHaveFocus();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(enlarge).toHaveFocus();
  });

  it('copies the email address of the support and keeps the focus on the button', async () => {
    userEvent.setup(); // Gives jsdom a clipboard, which it does not have.
    renderSite('/support');

    const copy = await tabTo('button', 'Copy email address');
    await userEvent.keyboard('{Enter}');

    expect(await screen.findByText('Copied')).toBeInTheDocument();
    expect(copy).toHaveFocus();
  });

  it('pauses and plays the animation with its button', async () => {
    renderSite('/');
    await screen.findByRole('button', { name: 'Play animation' });

    await tabTo('button', 'Play animation');
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');

    expect(simulation.toggle).toHaveBeenCalledTimes(2);
  });
});
