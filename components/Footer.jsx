import Link from 'next/link';
import BrandMark from './BrandMark';
import CopyrightYear from './CopyrightYear';
import SocialLinks from './SocialLinks';
import { ACADEMY, FOOTER_WINGS, NAV_ITEMS, ROUTES, mailLink, telLink } from '../data/siteData';
import { programmeLink } from '../lib/links';
import { LEGAL_META, LEGAL_ROUTES } from '../data/legalPages';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer grain">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href={ROUTES.home} className="brand" aria-label="Prof. Dilpreet Walia's Vijay Academy, home page">
              <BrandMark />
              <span className="brand-text">
                <small>Prof. Dilpreet Walia&apos;s</small>
                <strong>VIJAY ACADEMY</strong>
              </span>
            </Link>
            <p>
              Committed to academic excellence, disciplined mentorship, and top results in Classes 9th–12th and
              NEET, JEE &amp; NDA entrance examinations.
            </p>
            <p className="footer-tag">Smart Classes • Biometric Attendance • CCTV Secured Campus</p>
            <SocialLinks />
          </div>

          <nav className="footer-col" aria-label="Footer quick links">
            <h2>Quick Links</h2>
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <Link href={item.to}>{item.label}</Link>
                </li>
              ))}
              <li>
                <Link href={ROUTES.admissions}>Admission Enquiry</Link>
              </li>
              {Object.entries(LEGAL_ROUTES).map(([kind, route]) => (
                <li key={kind}><Link href={route}>{LEGAL_META[kind].title}</Link></li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Academic wings">
            <h2>Academic Wings</h2>
            <ul>
              {FOOTER_WINGS.map((item) => (
                <li key={item.label}>
                  <Link href={programmeLink(item.wing, item.course)}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-col">
            <h2>Visit &amp; Contact</h2>
            <address>
              {ACADEMY.address.lines.map((line) => (
                <span key={line} style={{ display: 'block' }}>
                  {line}
                </span>
              ))}
            </address>
            <a className="footer-phone" href={telLink}>
              {ACADEMY.phoneDisplay}
            </a>
            <a href={mailLink}>{ACADEMY.email}</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            &copy; <CopyrightYear initialYear={currentYear} /> Prof. Dilpreet Walia&apos;s Vijay Academy, Hoshiarpur. All Rights Reserved.
          </p>
          <p>Hoshiarpur, Punjab</p>
          <p>
            Designed and Developed by{' '}
            <a href="https://eklakshyasolutions.vercel.app/" target="_blank" rel="noopener noreferrer">
              Eklakshya Solutions
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
