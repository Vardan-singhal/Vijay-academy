import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Atom, FlaskConical, GraduationCap, Landmark, Leaf, Sigma } from 'lucide-react';
import SectionHeader from './SectionHeader';
import { ACADEMY, FACULTY, ROUTES } from '../data/siteData';

const GLYPHS = {
  founder: GraduationCap,
  physics: Atom,
  chemistry: FlaskConical,
  biology: Leaf,
  mathematics: Sigma,
  commerce: Landmark,
};

/** Colour treatment of each identity plate. */
const TONES = {
  founder: 'dark',
  physics: 'light',
  chemistry: 'lime',
  biology: 'dark',
  mathematics: 'lime',
  commerce: 'light',
};

const LINE = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4 };
const fixed = (value) => value.toFixed(1);

function hexagon(cx, cy, radius) {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i + Math.PI / 6;
    return `${fixed(cx + radius * Math.cos(angle))},${fixed(cy + radius * Math.sin(angle))}`;
  }).join(' ');
}

function helix(phase) {
  return Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    return `${fixed(200 + 95 * Math.sin(t * Math.PI * 3 + phase))},${fixed(10 + t * 480)}`;
  }).join(' ');
}

/** Subject-themed line art drawn on a 400 × 500 canvas. */
function Motif({ type }) {
  if (type === 'physics') {
    return (
      <g {...LINE}>
        {[0, 60, 120].map((rotation) => (
          <ellipse key={rotation} cx="200" cy="250" rx="178" ry="64" transform={`rotate(${rotation} 200 250)`} />
        ))}
        <circle cx="200" cy="250" r="15" fill="currentColor" stroke="none" />
        <circle cx="378" cy="250" r="6" fill="currentColor" stroke="none" />
        <circle cx="111" cy="96" r="6" fill="currentColor" stroke="none" />
        <circle cx="111" cy="404" r="6" fill="currentColor" stroke="none" />
      </g>
    );
  }

  if (type === 'chemistry') {
    const radius = 70;
    const width = Math.sqrt(3) * radius;
    const centres = [
      [200, 250],
      [200 + width, 250],
      [200 - width, 250],
      [200 + width / 2, 250 + 1.5 * radius],
      [200 - width / 2, 250 + 1.5 * radius],
      [200 + width / 2, 250 - 1.5 * radius],
      [200 - width / 2, 250 - 1.5 * radius],
    ];
    return (
      <g {...LINE}>
        {centres.map(([cx, cy]) => (
          <polygon key={`${cx}-${cy}`} points={hexagon(cx, cy, radius)} />
        ))}
        <circle cx="200" cy="250" r="38" />
      </g>
    );
  }

  if (type === 'biology') {
    const rungs = Array.from({ length: 15 }, (_, i) => {
      const t = (i + 0.5) / 15;
      const offset = 95 * Math.sin(t * Math.PI * 3);
      return [200 + offset, 200 - offset, 10 + t * 480];
    });
    return (
      <g {...LINE}>
        <polyline points={helix(0)} strokeWidth="2" />
        <polyline points={helix(Math.PI)} strokeWidth="2" />
        {rungs.map(([x1, x2, y]) => (
          <line key={y} x1={fixed(x1)} x2={fixed(x2)} y1={fixed(y)} y2={fixed(y)} />
        ))}
      </g>
    );
  }

  if (type === 'mathematics') {
    const curve = Array.from({ length: 61 }, (_, i) => {
      const x = 20 + i * 6;
      return `${x},${fixed(250 - 120 * Math.sin((i / 60) * Math.PI * 2))}`;
    }).join(' ');
    return (
      <g {...LINE}>
        {Array.from({ length: 9 }, (_, i) => 40 + i * 40).map((x) => (
          <line key={`v${x}`} x1={x} x2={x} y1="30" y2="470" opacity="0.5" />
        ))}
        {Array.from({ length: 11 }, (_, i) => 50 + i * 40).map((y) => (
          <line key={`h${y}`} x1="20" x2="380" y1={y} y2={y} opacity="0.5" />
        ))}
        <line x1="20" x2="380" y1="250" y2="250" strokeWidth="2" />
        <line x1="200" x2="200" y1="30" y2="470" strokeWidth="2" />
        <polyline points={curve} strokeWidth="2.6" />
      </g>
    );
  }

  if (type === 'commerce') {
    const bars = [110, 160, 140, 220, 200, 290, 340];
    return (
      <g {...LINE}>
        {bars.map((height, i) => (
          <rect key={height} x={36 + i * 48} y={440 - height} width="30" height={height} />
        ))}
        <polyline points={bars.map((height, i) => `${51 + i * 48},${414 - height}`).join(' ')} strokeWidth="2.6" />
        <line x1="16" x2="384" y1="440" y2="440" strokeWidth="2" />
      </g>
    );
  }

  return (
    <g {...LINE}>
      {[60, 110, 160, 210, 260, 310].map((radius) => (
        <circle key={radius} cx="200" cy="250" r={radius} />
      ))}
      <line x1="0" x2="400" y1="250" y2="250" />
      <line x1="200" x2="200" y1="0" y2="500" />
    </g>
  );
}

/**
 * Editorial identity plate. Shows the supplied photograph when `member.photo` is
 * set; otherwise a subject-themed placeholder. It never shows a fabricated portrait.
 */
export function Portrait({ member, className = '' }) {
  const Glyph = GLYPHS[member.glyph] ?? GraduationCap;
  const tone = TONES[member.glyph] ?? 'light';
  const classes = `portrait portrait--${tone}${member.featured ? ' portrait--founder' : ''} ${className}`.trim();

  return (
    <div className={classes}>
      {member.photo ? (
        <Image src={member.photo} alt={`Portrait of ${member.name}`} width="800" height="1000" loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw" />
      ) : (
        <>
          <svg
            className="portrait-motif"
            viewBox="0 0 400 500"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            focusable="false"
          >
            <Motif type={member.glyph} />
          </svg>
          <span className="portrait-monogram" aria-hidden="true">
            {member.initials}
          </span>
        </>
      )}
      <span className="portrait-tag">
        <Glyph size={14} strokeWidth={2} aria-hidden="true" />
        {member.tag}
      </span>
    </div>
  );
}

/** Founder spotlight followed by the full teaching team (Faculty page). */
export default function Faculty({ records = FACULTY } = {}) {
  const founder = records.find(member => member.featured);
  const team = records.filter(member => member.id !== founder?.id);

  return (
    <section className="section section--ivory" aria-label="Faculty profiles">
      <div className="container">
        {founder && <article className="founder" aria-labelledby="founder-name">
          <Portrait member={founder} className="reveal-mask" />

          <div className="founder-body reveal">
            <p className="eyebrow">{founder.role.replaceAll(', ', ' · ').replaceAll(' & ', ' · ')}</p>
            <h2 className="founder-name" id="founder-name">
              {founder.name}
            </h2>
            <p className="founder-role">{founder.role}</p>

            <dl className="dl-grid">
              <div className="dl-row">
                <dt>Focus</dt>
                <dd>{founder.subject}</dd>
              </div>
              <div className="dl-row">
                <dt>Qualification</dt>
                <dd>{founder.qualification}</dd>
              </div>
              <div className="dl-row">
                <dt>Experience</dt>
                <dd>{founder.experience}</dd>
              </div>
            </dl>

            <p className="lead">
              Founded and led by Prof. Dilpreet Walia, Vijay Academy&apos;s approach rests on personalised
              mentorship, conceptual clarity and consistent accountability for every learner.
            </p>
          </div>
        </article>}

        <SectionHeader id="team-title" index="02" eyebrow="Faculty team" title="Subject specialists for every stream." />

        <ul className="faculty-grid" aria-labelledby="team-title">
          {team.map((member) => (
            <li className="faculty-card reveal" key={member.id}>
              <Portrait member={member} className="reveal-mask" />
              <div className="faculty-id">
                <p className="faculty-subject">{member.subject}</p>
                <h3 className="faculty-name">{member.name}</h3>
                <p className="faculty-role">{member.role}</p>
              </div>
              <dl className="dl-grid">
                <div className="dl-row">
                  <dt>Qualification</dt>
                  <dd>{member.qualification}</dd>
                </div>
                <div className="dl-row">
                  <dt>Experience</dt>
                  <dd>{member.experience}</dd>
                </div>
              </dl>
            </li>
          ))}

          <li className="faculty-cta reveal">
            <p className="eyebrow eyebrow--light">Admissions Open · {ACADEMY.session}</p>
            <h3>Learn directly from PGT subject specialists.</h3>
            <Link href={ROUTES.admissions} className="btn btn--lime">
              Enquire for Admission <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
