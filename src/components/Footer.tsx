import { Link } from 'react-router-dom';
import { site } from '../config/site';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const years =
    currentYear > site.copyrightStartYear
      ? `${site.copyrightStartYear} - ${currentYear}`
      : `${site.copyrightStartYear}`;

  return (
    <footer className="footer">
      Copyright © {years} {site.name}
      <span aria-hidden="true"> · </span>
      <Link to="/privacy" className="footer__link">
        Privacy
      </Link>
    </footer>
  );
}
