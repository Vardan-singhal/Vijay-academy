import { GraduationCap } from 'lucide-react';
import { ACADEMY } from '../data/siteData';

/**
 * Rotating "Admissions Open" seal. Purely decorative: the session is always stated
 * in text nearby. `id` keeps the SVG path reference unique when several are on a page.
 */
export default function SessionBadge({ id = 'session-ring', className = '' }) {
  return (
    <div className={`session-badge ${className}`.trim()} aria-hidden="true">
      <svg className="ring" viewBox="0 0 160 160" focusable="false">
        <defs>
          <path id={id} d="M80,80 m-62,0 a62,62 0 1,1 124,0 a62,62 0 1,1 -124,0" />
        </defs>
        <text>
          <textPath href={`#${id}`} textLength="384" lengthAdjust="spacing">
            Admissions Open • Session {ACADEMY.session} •
          </textPath>
        </text>
      </svg>
      <span className="session-badge-core">
        <GraduationCap size={34} strokeWidth={1.6} />
      </span>
    </div>
  );
}
