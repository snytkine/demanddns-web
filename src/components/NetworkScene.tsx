import { useEffect, useRef, useState } from 'react';
import { animationConfig } from '../config/animation';
import type { Theme } from '../hooks/useTheme';
import { NetworkSimulation, type SimulationStatus } from '../three/NetworkSimulation';

/** What the button does in each state of the animation; it is also its name. */
const CONTROLS: Record<SimulationStatus, string> = {
  running: 'Pause animation',
  paused: 'Play animation',
  finished: 'Replay animation',
};

const DESCRIPTION =
  'Network diagram: workstations and servers send DNS queries to the DNS server, which sometimes asks the Internet.';

interface NetworkSceneProps {
  readonly theme: Theme;
}

export default function NetworkScene({ theme }: NetworkSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<NetworkSimulation | null>(null);
  const themeRef = useRef(theme);
  const [status, setStatus] = useState<SimulationStatus>('paused');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let simulation: NetworkSimulation;
    try {
      simulation = new NetworkSimulation(container, animationConfig, themeRef.current, setStatus);
    } catch {
      // WebGL is unavailable; the page works without the animation.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reports a failure of the external WebGL system
      setFailed(true);
      return;
    }
    simulationRef.current = simulation;
    // Respect the system "reduce motion" setting: start paused, play on click.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) simulation.play();
    return () => {
      simulation.dispose();
      simulationRef.current = null;
    };
  }, []);

  useEffect(() => {
    themeRef.current = theme;
    simulationRef.current?.setTheme(theme);
  }, [theme]);

  if (failed) return null;

  const toggle = () => simulationRef.current?.toggle();

  return (
    // A click anywhere on the picture pauses or plays it, as it always did; the button below is the way for
    // the keyboard and for screen readers, so the picture itself takes no focus.
    // eslint-disable-next-line jsx-a11y-x/click-events-have-key-events, jsx-a11y-x/no-static-element-interactions -- a mouse shortcut for the button inside it
    <div className="scene" onClick={toggle}>
      <div ref={containerRef} className="scene__canvas" role="img" aria-label={DESCRIPTION} />
      <button
        type="button"
        className="glass scene__control"
        onClick={(event) => {
          // The click is the button's own; it must not reach the picture and toggle twice.
          event.stopPropagation();
          toggle();
        }}
      >
        {CONTROLS[status]}
      </button>
    </div>
  );
}
