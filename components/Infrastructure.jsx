'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  Atom,
  CalendarCheck,
  Camera,
  Check,
  ClipboardCheck,
  Fingerprint,
  Handshake,
  MessageCircle,
  Monitor,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import SectionHeader from './SectionHeader';
import { INFRASTRUCTURE } from '../data/siteData';
import { MEDIA } from '../data/media';

import { FEATURE_ICONS } from '../lib/featureIcons';

const pad = (value) => String(value).padStart(2, '0');

/** A photograph or branded illustration for each infrastructure feature. */
function PillarVisual({ id }) {
  if (id === 'smart') {
    return (
      <div className="pillar-visual pv-photo">
        <Image
          src={MEDIA.classroom.src}
          alt={MEDIA.classroom.alt}
          width={MEDIA.classroom.width}
          height={MEDIA.classroom.height}
          loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw"
        />
        <div className="pv-orbit" aria-hidden="true">
          <span className="orbit orbit--1" />
          <span className="orbit orbit--2" />
          <span className="orbit orbit--3" />
          <span className="orbit-core">
            <Atom size={20} strokeWidth={1.8} />
          </span>
        </div>
        <p className="pv-caption">3D visual simulations</p>
      </div>
    );
  }

  if (id === 'biometric') {
    return (
      <div
        className="pillar-visual mock mock--center"
        role="img"
        aria-label="Illustration of a biometric check-in confirmation with an attendance alert for parents"
      >
        <div className="mock-row">
          <span className="mock-fp">
            <Fingerprint size={46} strokeWidth={1.4} />
          </span>
          <div>
            <p className="mock-title">Check-in recorded</p>
            <p className="mock-sub">Automated biometric check-in</p>
          </div>
        </div>
        <span className="mock-alert">
          <MessageCircle size={16} />
          Attendance alert sent to parent via SMS / WhatsApp
        </span>
      </div>
    );
  }

  if (id === 'cctv') {
    return (
      <div
        className="pillar-visual mock"
        role="img"
        aria-label="Illustration of a live high-definition CCTV monitoring grid"
      >
        <div className="mock-head">
          <span className="rec">
            <span className="rec-dot" />
            Live · HD
          </span>
          <span className="rec">24x7 surveillance</span>
        </div>
        <div className="mock-cctv">
          {[0, 1, 2, 3].map((tile) => (
            <div className="cctv-tile" key={tile}>
              <span className="rec">
                <span className="rec-dot" />
                Rec
              </span>
              <Camera size={22} strokeWidth={1.5} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="pillar-visual mock"
      role="img"
      aria-label="Illustration of scheduled parent-teacher meetings, weekly scorecards and progress monitoring"
    >
      <div className="mock-timeline">
        <div className="tl-item">
          <span className="tl-icon">
            <CalendarCheck size={20} />
          </span>
          <div>
            <strong>Scheduled PTMs</strong>
            <small>Planned parent-teacher meetings</small>
          </div>
        </div>
        <div className="tl-item">
          <span className="tl-icon">
            <ClipboardCheck size={20} />
          </span>
          <div>
            <strong>Weekly test scorecards</strong>
            <small>Shared with guardians after weekly tests</small>
          </div>
        </div>
        <div className="tl-item">
          <span className="tl-icon">
            <TrendingUp size={20} />
          </span>
          <div>
            <strong>Progress monitoring</strong>
            <small>Transparent academic progress tracking</small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Infrastructure() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef([]);

  // The last feature whose top has passed the middle of the viewport drives the sticky
  // visual. Reading positions directly keeps it correct after instant jumps as well.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      let next = 0;
      stepRefs.current.forEach((el, index) => {
        if (el && el.getBoundingClientRect().top <= middle) next = index;
      });
      setActive(next);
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
  }, []);

  return (
    <section id="infrastructure" className="section section--white" aria-labelledby="infra-title">
      <div className="container">
        <div className="infra-head">
          <SectionHeader
            id="infra-title"
            index="02"
            eyebrow="Infrastructure & Learning Environment"
            title="A learning environment built for focus and accountability."
          />
          <p className="lead reveal">
            Smart classrooms, automated attendance, round-the-clock security and structured communication with
            parents, all designed so students can concentrate on learning.
          </p>
        </div>

        <div className="infra-story">
          {/* Sticky visual for large screens. Decorative duplicate of the per-step visuals. */}
          <div className="infra-stage" aria-hidden="true">
            <div className="infra-stage-frame">
              {INFRASTRUCTURE.map((item, index) => (
                <div className={`stage-slide${active === index ? ' is-active' : ''}`} key={item.id}>
                  <PillarVisual id={item.id} />
                </div>
              ))}
            </div>
            <div className="infra-stage-meta">
              <span className="stage-count">
                <b>{pad(active + 1)}</b> / {pad(INFRASTRUCTURE.length)}
              </span>
              <span className="stage-bar">
                <i style={{ transform: `scaleX(${(active + 1) / INFRASTRUCTURE.length})` }} />
              </span>
              <span className="stage-name">{INFRASTRUCTURE[active].title}</span>
            </div>
          </div>

          <ol className="infra-steps">
            {INFRASTRUCTURE.map((item, index) => {
              const Icon = FEATURE_ICONS[item.id];
              return (
                <li
                  className={`infra-step${active === index ? ' is-active' : ''}`}
                  key={item.id}
                  ref={(el) => {
                    stepRefs.current[index] = el;
                  }}
                >
                  <div className="step-visual reveal-mask">
                    <PillarVisual id={item.id} />
                  </div>
                  <div className="step-top">
                    <span className="step-num">
                      {pad(index + 1)} / {pad(INFRASTRUCTURE.length)}
                    </span>
                    <span className="step-rule" aria-hidden="true" />
                    <span className="step-icon">
                      <Icon size={26} strokeWidth={1.7} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="step-title">{item.title}</h3>
                  <p className="step-desc">{item.description}</p>
                  <ul className="pillar-points">
                    {item.points.map((point) => (
                      <li key={point}>
                        <Check size={14} strokeWidth={3} aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
