import { SOCIAL_LINKS } from '../data/siteData';

function SocialIcon({ name }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {name === 'Facebook' ? (
        <path fill="currentColor" d="M14 22v-9h3l.5-4H14V7c0-1.15.3-2 2-2h2V1.4A26 26 0 0 0 15 1c-3 0-5 1.8-5 5v3H7v4h3v9z" />
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </g>
      )}
    </svg>
  );
}

export default function SocialLinks({ className = '', tabIndex, onClick }) {
  return (
    <div className={`social-links ${className}`.trim()}>
      {SOCIAL_LINKS.map(({ name, href }) => {
        return (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Vijay Academy on ${name} (opens in a new tab)`}
            title={name}
            tabIndex={tabIndex}
            onClick={onClick}
          >
            <SocialIcon name={name} />
          </a>
        );
      })}
    </div>
  );
}
