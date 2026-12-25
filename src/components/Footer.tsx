import { Link } from 'react-router-dom';
import { footerLinks, site } from '../config/site';
import { FooterSeparator } from './FooterSeparator';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const years =
    currentYear > site.copyrightStartYear
      ? `${site.copyrightStartYear} - ${currentYear}`
      : `${site.copyrightStartYear}`;

  return (
    <footer className="footer">
      <span>
        Copyright © {years} {site.name}
      </span>
      {footerLinks.map(({ path, label }) => (
        <span key={path} className="footer__item">
          <FooterSeparator />
          <Link to={path} className="footer__link">
            {label}
          </Link>
        </span>
      ))}
    </footer>
  );
}
