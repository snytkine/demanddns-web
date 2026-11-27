import { useState, type AnimationEvent, type ReactNode } from 'react';
import { useLocation, type Location } from 'react-router-dom';

interface PageTransitionProps {
  /** Renders the routes for the location currently on screen. */
  readonly children: (location: Location) => ReactNode;
}

/**
 * Animates the old page out, then swaps in the new page and animates it in.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const [displayed, setDisplayed] = useState(location);
  // While the router is ahead of what is on screen, the old page is leaving.
  const stage = location.pathname === displayed.pathname ? 'enter' : 'exit';
  // A change of the part after the # (or of the query) on the same page is not a new page: it is shown
  // at once, as the page itself reads it, for example to choose a topic of the documentation.
  const shown = stage === 'enter' ? location : displayed;

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || stage !== 'exit') return;
    setDisplayed(location);
    window.scrollTo(0, 0);
  };

  return (
    <div className={`page page--${stage}`} onAnimationEnd={handleAnimationEnd}>
      {children(shown)}
    </div>
  );
}
