import { Link, NavLink } from 'react-router-dom';
import { navItems, PHONE_QUERY, site } from '../config/site';
import { useMediaQuery } from '../hooks/useMediaQuery';
import type { Theme } from '../hooks/useTheme';
import { GlassIcon } from './GlassIcon';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  readonly theme: Theme;
  readonly onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const phone = useMediaQuery(PHONE_QUERY);
  return (
    <header className="glass toolbar">
      <div className="toolbar__title">
        <span className="traffic-lights" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <Link to="/" className="brand">
          {site.name}
        </Link>
      </div>

      <nav className="nav" aria-label="Main">
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === '/'} className="nav__item">
            <GlassIcon name={item.icon} />
            {/* Only the label that is seen is in the page, so it is also the link's name (WCAG 2.5.3). */}
            <span>{phone && item.shortLabel ? item.shortLabel : item.label}</span>
          </NavLink>
        ))}
      </nav>

      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
    </header>
  );
}
