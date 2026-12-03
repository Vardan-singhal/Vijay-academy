'use client';

import Image from 'next/image';
import { useRef } from 'react';
import Link from 'next/link';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, Fingerprint, Handshake, Monitor, ShieldCheck, TrendingUp } from 'lucide-react';
import SessionBadge from './SessionBadge';
import { ACADEMY, HERO_HIGHLIGHTS, ROUTES, WINGS } from '../data/siteData';
import { MEDIA } from '../data/media';
import { programmeLink } from '../lib/links';
import { gsap, prefersReducedMotion } from '../lib/motion';

const HIGHLIGHT_ICONS = {
  results: TrendingUp,
  smart: Monitor,
  biometric: Fingerprint,
  cctv: ShieldCheck,
  parents: Handshake,
};

/** Full-screen opening of the home page. */
export default function Hero() {
  const scope = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // Entrance: image settles in, headline rises line by line, details follow.
      gsap
        .timeline({ defaults: { ease: 'power4.out' } })
        .fromTo(
          '.hero-bg-img',
          { scale: 1.2, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 2.4, ease: 'power3.out' },
          0,
        )
        .from('.hero-eyebrow', { autoAlpha: 0, y: 16, duration: 0.9 }, 0.2)
        .from('.hero-title .line > span', { yPercent: 115, duration: 1.3, stagger: 0.12 }, 0.3)
        .from('.hero-sub, .hero-ctas', { autoAlpha: 0, y: 26, duration: 1, stagger: 0.1 }, 0.9)
        .from('.hero-wings li', { autoAlpha: 0, y: 22, duration: 0.9, stagger: 0.09 }, 1)
        .from('.hero-badge', { autoAlpha: 0, scale: 0.8, duration: 1.1, ease: 'power3.out' }, 1.1)
        .from('.hero-highlights', { autoAlpha: 0, y: 20, duration: 0.9 }, 1.15);

      // Parallax: the photograph drifts more slowly than the page.
      gsap.to('.hero-bg-move', {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: scope.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    { scope },
  );

  return (
    <section className="hero" ref={scope} aria-labelledby="hero-title">
      <div className="hero-bg">
        <div className="hero-bg-move">
          <Image
            className="hero-bg-img"
            src={MEDIA.hero.src}
            alt={MEDIA.hero.alt}
            width={MEDIA.hero.width}
            height={MEDIA.hero.height}
            preload sizes="100vw"
          />
        </div>
        <span className="hero-shade" aria-hidden="true" />
      </div>

      <div className="container hero-inner">
        <p className="hero-eyebrow">
          <span className="pulse" aria-hidden="true" />
          Admissions Open · Session {ACADEMY.session}
        </p>

        <h1 className="hero-title" id="hero-title">
          <span className="line">
            <span>Building Knowledge.</span>
          </span>{' '}
          <span className="line">
            <span className="is-lime">Creating Futures.</span>
          </span>{' '}
          <span className="line">
            <span>Shaping Tomorrow&apos;s Leaders.</span>
          </span>
        </h1>

        <div className="hero-bottom">
          <div className="hero-intro">
            <p className="hero-sub">
              Prof. Dilpreet Walia&apos;s Vijay Academy in Hoshiarpur, Punjab offers focused coaching for{' '}
              <strong>Classes 9th–12th</strong> across <strong>Medical, Non-Medical and Commerce</strong> streams,
              with dedicated preparation for <strong>NEET, JEE and NDA</strong>.
            </p>

            <div className="hero-ctas">
              <Link href={ROUTES.programmes} className="btn btn--lime">
                Explore Our Programmes <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href={ROUTES.admissions} className="btn btn--ghost-light">
                Enquire for Admission
              </Link>
            </div>
          </div>

          <ol className="hero-wings" aria-label="Academic wings">
            {WINGS.map((wing) => (
              <li key={wing.id}>
                <Link href={programmeLink(wing.id)}>
                  <span className="hw-num">{wing.number}</span>
                  <span className="hw-body">
                    <strong>{wing.name}</strong>
                    <span>{wing.range}</span>
                  </span>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <SessionBadge id="hero-ring" className="hero-badge" />

      <div className="hero-highlights">
        <div className="hh-track">
          {[0, 1].map((group) => (
            <ul
              className="hh-group"
              key={group}
              aria-label={group === 0 ? 'Academy highlights' : undefined}
              aria-hidden={group === 1 ? 'true' : undefined}
            >
              {HERO_HIGHLIGHTS.map((item) => {
                const Icon = HIGHLIGHT_ICONS[item.id];
                return (
                  <li key={item.id}>
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                    {item.label}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
