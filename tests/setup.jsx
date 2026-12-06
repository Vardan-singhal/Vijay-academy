import React from 'react';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

vi.mock('next/link', () => ({
  default: React.forwardRef(function Link({ href, children, ...props }, ref) {
    const url = typeof href === 'string' ? href : `${href.pathname}${href.query ? `?${new URLSearchParams(href.query)}` : ''}${href.hash ?? ''}`;
    return <a {...props} ref={ref} href={url}>{children}</a>;
  }),
}));
vi.mock('next/image', () => ({ default: ({ preload, sizes, ...props }) => <img {...props} /> }));
vi.mock('next/navigation', () => ({
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
  useRouter: () => ({ replace: vi.fn() }),
}));
vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('../lib/motion', () => ({
  gsap: { from: vi.fn(), fromTo: vi.fn(), to: vi.fn(), timeline: vi.fn() },
  ScrollTrigger: { refresh: vi.fn() },
  prefersReducedMotion: () => true,
  animateCount: vi.fn(),
}));

beforeEach(() => {
  // Unit tests must never connect to the developer's configured SQL database.
  vi.stubEnv('DB_HOST', '');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) }));
  window.history.replaceState(null, '', '/');
  window.matchMedia = vi.fn((media) => ({ matches: false, media, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
