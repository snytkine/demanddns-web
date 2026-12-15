import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { animationConfig } from '../config/animation';
import { stubMatchMedia } from '../test/setup';
import type { SimulationStatus } from '../three/NetworkSimulation';
import NetworkScene from './NetworkScene';

const fake = vi.hoisted(() => {
  const onStatusChange: (status: SimulationStatus) => void = () => {};
  return {
    shouldThrow: false,
    args: [] as unknown[],
    onStatusChange,
    play: vi.fn(),
    toggle: vi.fn(),
    setTheme: vi.fn(),
    dispose: vi.fn(),
  };
});

vi.mock('../three/NetworkSimulation', () => ({
  NetworkSimulation: class {
    play = fake.play;
    toggle = fake.toggle;
    setTheme = fake.setTheme;
    dispose = fake.dispose;
    constructor(...args: [HTMLElement, unknown, string, (status: SimulationStatus) => void]) {
      if (fake.shouldThrow) throw new Error('WebGL unavailable');
      fake.args = args;
      fake.onStatusChange = args[3];
    }
  },
}));

beforeEach(() => {
  fake.shouldThrow = false;
  fake.args = [];
  fake.play.mockClear();
  fake.toggle.mockClear();
  fake.setTheme.mockClear();
  fake.dispose.mockClear();
});

describe('NetworkScene', () => {
  it('creates the simulation in its picture with the configured settings and starts it', () => {
    render(<NetworkScene theme="dark" />);
    const picture = screen.getByRole('img', { name: /^Network diagram: workstations and servers/ });
    expect(fake.args[0]).toBe(picture);
    expect(fake.args[1]).toBe(animationConfig);
    expect(fake.args[2]).toBe('dark');
    expect(fake.play).toHaveBeenCalledOnce();
  });

  it('starts paused when the system asks for reduced motion', () => {
    stubMatchMedia((query) => query.includes('prefers-reduced-motion'));
    render(<NetworkScene theme="light" />);
    expect(fake.play).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Play animation' })).toBeInTheDocument();
  });

  it('has a button named after what it does in each state of the animation', () => {
    render(<NetworkScene theme="light" />);
    act(() => {
      fake.onStatusChange('running');
    });
    expect(screen.getByRole('button', { name: 'Pause animation' })).toBeInTheDocument();
    act(() => {
      fake.onStatusChange('finished');
    });
    expect(screen.getByRole('button', { name: 'Replay animation' })).toBeInTheDocument();
  });

  it('toggles once with the button, from the mouse or the keyboard', async () => {
    render(<NetworkScene theme="light" />);
    await userEvent.click(screen.getByRole('button'));
    expect(fake.toggle).toHaveBeenCalledOnce();

    screen.getByRole('button').focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(fake.toggle).toHaveBeenCalledTimes(3);
  });

  it('also toggles on a click on the picture, which takes no focus itself', async () => {
    render(<NetworkScene theme="light" />);
    const picture = screen.getByRole('img');
    expect(picture).not.toHaveAttribute('tabindex');

    await userEvent.click(picture);

    expect(fake.toggle).toHaveBeenCalledOnce();
  });

  it('forwards theme changes to the running simulation', () => {
    const { rerender } = render(<NetworkScene theme="light" />);
    rerender(<NetworkScene theme="dark" />);
    expect(fake.setTheme).toHaveBeenLastCalledWith('dark');
  });

  it('disposes the simulation when removed', () => {
    const { unmount } = render(<NetworkScene theme="light" />);
    unmount();
    expect(fake.dispose).toHaveBeenCalledOnce();
  });

  it('renders nothing when WebGL is unavailable', () => {
    fake.shouldThrow = true;
    const { container } = render(<NetworkScene theme="light" />);
    expect(container).toBeEmptyDOMElement();
  });
});
