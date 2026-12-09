'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, MessageCircle, Phone, X } from 'lucide-react';
import BrandMark from './BrandMark';
import SocialLinks from './SocialLinks';
import { ACADEMY, NAV_ITEMS, ROUTES, telLink, whatsappLink } from '../data/siteData';

const DESKTOP_NAV_QUERY = '(min-width: 1300px)';

/** Id of the navigation item that owns the current path, if any. */
function activeNavId(pathname) {
  const match = NAV_ITEMS.find((item) =>
    item.to === ROUTES.home ? pathname === ROUTES.home : pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
  return match ? match.id : null;
}

export default function Header() {
  const pathname = usePathname();
  const active = activeNavId(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pill, setPill] = useState({ x: 0, width: 0, visible: false });
  const linkRefs = useRef({});
  const progressRef = useRef(null);

  // Solid background once the visitor leaves the top, plus the reading-progress line.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  // Slide the lime indicator pill beneath the link of the page being viewed.
  useLayoutEffect(() => {
    const place = () => {
      const el = active ? linkRefs.current[active] : null;
      if (el && el.offsetWidth > 0) {
        setPill({ x: el.offsetLeft, width: el.offsetWidth, visible: true });
      } else {
        setPill((previous) => ({ ...previous, visible: false }));
      }
    };
    place();
    window.addEventListener('resize', place);
    document.fonts?.ready.then(place).catch(() => {});
    return () => window.removeEventListener('resize', place);
  }, [active]);

  // The mobile menu closes whenever a new page opens.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Mobile menu: lock page scroll, close on Escape and when the desktop nav takes over.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const desktop = window.matchMedia(DESKTOP_NAV_QUERY);
    const onDesktop = (event) => {
      if (event.matches) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onDesktop);
    return () => {
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onDesktop);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const headerClass = `site-header${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}`;

  return (
    <>
      <header className={headerClass}>
        <div className="container header-inner">
          <Link
            href={ROUTES.home}
            className="brand"
            aria-label="Prof. Dilpreet Walia's Vijay Academy, home page"
            onClick={closeMenu}
          >
            <BrandMark />
            <span className="brand-text">
              <small>Prof. Dilpreet Walia&apos;s</small>
              <strong>VIJAY ACADEMY</strong>
            </span>
          </Link>

          <nav className="nav-desktop" aria-label="Primary">
            <div className="nav-list">
              <span
                className="nav-pill"
                aria-hidden="true"
                style={{
                  transform: `translateX(${pill.x}px)`,
                  width: pill.width,
                  opacity: pill.visible ? 1 : 0,
                }}
              />
              <ul className="nav-ul">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.to}
                      className={`nav-link${active === item.id ? ' is-active' : ''}`}
                      aria-current={active === item.id ? 'page' : undefined}
                      ref={(el) => {
                        linkRefs.current[item.id] = el;
                      }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="header-actions">
            <SocialLinks className="header-socials" />
            <Link
              href={ROUTES.admissions}
              className="btn header-cta"
              aria-current={pathname === ROUTES.admissions ? 'page' : undefined}
              onClick={closeMenu}
            >
              <span className="cta-long">Admission Enquiry</span>
              <span className="cta-short">Enquire</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <span className="scroll-progress" ref={progressRef} aria-hidden="true" />
      </header>

      <div id="mobile-menu" className={`mobile-menu${menuOpen ? ' is-open' : ''}`} aria-hidden={!menuOpen}>
        <nav aria-label="Mobile">
          <ul className="mobile-nav">
            {NAV_ITEMS.map((item, index) => (
              <li key={item.id}>
                <Link
                  href={item.to}
                  onClick={closeMenu}
                  className={active === item.id ? 'is-active' : undefined}
                  aria-current={active === item.id ? 'page' : undefined}
                  style={{ '--i': index }}
                  tabIndex={menuOpen ? 0 : -1}
                >
                  {item.label}
                  <span className="num">{String(index + 1).padStart(2, '0')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mobile-foot">
          <Link
            href={ROUTES.admissions}
            onClick={closeMenu}
            className="btn btn--lime btn--block"
            tabIndex={menuOpen ? 0 : -1}
          >
            Admission Enquiry {ACADEMY.session} <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <div className="mobile-foot-row">
            <a href={telLink} className="btn btn--ghost-light" tabIndex={menuOpen ? 0 : -1}>
              <Phone size={18} aria-hidden="true" /> Call
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ghost-light"
              tabIndex={menuOpen ? 0 : -1}
            >
              <MessageCircle size={18} aria-hidden="true" /> WhatsApp
            </a>
          </div>
          <SocialLinks tabIndex={menuOpen ? 0 : -1} onClick={closeMenu} />
          <address>{ACADEMY.address.full}</address>
        </div>
      </div>
    </>
  );
}
