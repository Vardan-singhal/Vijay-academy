'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useGSAP } from '@gsap/react';
import Header from './Header';
import FloatingWhatsApp from './FloatingWhatsApp';
import { setupReveals } from '../lib/reveals';

/** Client behaviour surrounds server-rendered page and footer slots. */
export default function SiteFrame(props) {
  const pathname = usePathname();
  return pathname === '/admin' || pathname.startsWith('/admin/') ? props.children : <PublicSiteFrame {...props} />;
}

function PublicSiteFrame({ children, footer }) {
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef(null);
  const mainRef = useRef(null);
  const previousPath = useRef(pathname);
  const previousScrollPath = useRef(pathname);
  const restoringHistory = useRef(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    // Old bookmarks such as /#/programmes?wing=competitive remain reachable.
    const migrateHash = () => {
      if (window.location.hash.startsWith('#/')) {
        const target = window.location.hash.slice(1);
        // Permit only same-origin paths, including the original query and section.
        if (!target.startsWith('//')) router.replace(target);
      }
    };
    migrateHash();
    window.addEventListener('hashchange', migrateHash);
    return () => window.removeEventListener('hashchange', migrateHash);
  }, [router]);

  useEffect(() => {
    const onPopState = () => {
      restoringHistory.current = window.location.pathname !== previousScrollPath.current;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // The original site always starts a newly opened page at the top. Next Link
  // can retain the old scroll offset when the next page is already visible.
  // Run before reveal setup; leave Back/Forward restoration to Next itself.
  useLayoutEffect(() => {
    if (previousScrollPath.current === pathname) return;
    previousScrollPath.current = pathname;
    const restoring = restoringHistory.current;
    restoringHistory.current = false;
    if (restoring) return;
    const hash = window.location.hash.slice(1);
    let target;
    try { target = hash ? document.getElementById(decodeURIComponent(hash)) : null; }
    catch { target = null; }
    if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  useGSAP(() => setupReveals(rootRef.current), {
    dependencies: [pathname], scope: rootRef, revertOnUpdate: true,
  });

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    mainRef.current?.focus({ preventScroll: true });
    setAnnouncement(document.title);
  }, [pathname]);

  const skipToContent = (event) => {
    event.preventDefault();
    mainRef.current?.focus();
    mainRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
  };

  return (
    <div className="app" ref={rootRef}>
      <a className="skip-link" href="#main" onClick={skipToContent}>Skip to content</a>
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <div className="page" key={pathname}>{children}</div>
      </main>
      {footer}
      <FloatingWhatsApp />
      <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
    </div>
  );
}
