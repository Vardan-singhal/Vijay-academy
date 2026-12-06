import { Check, Medal } from 'lucide-react';
import Image from 'next/image';

export function ResultPhoto({ record }) {
  return record.photo ? <Image className="achiever-photo" src={record.photo} alt={`Portrait of ${record.name}`} width={96} height={96} loading="lazy" /> : null;
}

const pad = (value) => String(value).padStart(2, '0');

/** All records, highest numeric score first. */
export const rankResults = (records) => [...records].sort((a, b) => b.numericScore - a.numericScore);

/**
 * Shows a score exactly as recorded, with the unit ("%ile", "/ 720") set smaller
 * than the number. The text itself is never altered.
 */
export function Score({ text }) {
  const split = text.indexOf(' ');
  if (split === -1) return text;
  return (
    <>
      {text.slice(0, split)}
      <span className="score-unit">{text.slice(split)}</span>
    </>
  );
}

/** Medal-inspired mark for the highest-ranked result. */
function MedalMark() {
  return (
    <svg className="medal" width="88" height="110" viewBox="0 0 120 150" aria-hidden="true" focusable="false">
      <path d="M30 0h30l-6 58H36z" fill="rgba(200,241,105,0.45)" />
      <path d="M90 0H60l6 58h18z" fill="rgba(200,241,105,0.75)" />
      <circle cx="60" cy="96" r="50" fill="#C8F169" />
      <circle cx="60" cy="96" r="38" fill="none" stroke="#123B3A" strokeWidth="1.5" strokeDasharray="3 5" opacity="0.55" />
      <text x="60" y="112" textAnchor="middle" fontFamily="var(--font-head)" fontWeight="800" fontSize="46" fill="#123B3A">
        1
      </text>
    </svg>
  );
}

function Achievements({ items, className, size = 15 }) {
  return (
    <ul className={className}>
      {items.map((achievement) => (
        <li key={achievement}>
          <Check size={size} strokeWidth={2.6} aria-hidden="true" />
          {achievement}
        </li>
      ))}
    </ul>
  );
}

/** Featured panel for the highest-ranked result. */
export function TopperCard({ record }) {
  return (
    <article className="topper" aria-label={`Highest-ranked result: ${record.name}`}>
      <span className="topper-ghost" aria-hidden="true">
        01
      </span>
      <div className="topper-main">
        <div className="topper-head">
          <ResultPhoto record={record} />
          <MedalMark />
          <div>
            <span className="topper-tag">Highest-ranked result</span>
            <p className="topper-stream">
              {record.stream} · {record.year}
              {record.course && <span> · {record.course}</span>}
            </p>
          </div>
        </div>
        <h3 className="topper-name">{record.name}</h3>
      </div>
      <div className="topper-side">
        <p className="topper-score-label">Result highlight</p>
        <p className="topper-score">
          <Score text={record.scoreDisplay} />
        </p>
        <Achievements items={record.achievements} className="achv-list" size={18} />
      </div>
    </article>
  );
}

/** Second and third place. */
export function PodiumCard({ record, rank }) {
  return (
    <li className="podium-card">
      <div className="podium-top">
        <span className="podium-rank">
          <Medal size={18} aria-hidden="true" />
          Rank {pad(rank)}
        </span>
        <span>
          {record.stream} · {record.year}
        </span>
      </div>
      <h3 className="podium-name">{record.name}</h3>
      <ResultPhoto record={record} />
      {record.course && <p>{record.course}</p>}
      <p className="podium-score">
        <Score text={record.scoreDisplay} />
      </p>
      <Achievements items={record.achievements} className="result-achv" />
    </li>
  );
}

