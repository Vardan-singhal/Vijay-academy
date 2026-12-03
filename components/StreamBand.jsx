import { STREAMS } from '../data/siteData';

/**
 * Oversized type that spells out everything the academy coaches for.
 * It slides sideways in step with the scroll position; with reduced motion
 * it becomes a static, wrapped list.
 */
export default function StreamBand() {
  return (
    <div className="stream-band">
      <div className="stream-track" data-scrub-x="-14">
        {[0, 1, 2].map((group) => (
          <ul
            className="stream-group"
            key={group}
            aria-label={group === 0 ? 'Coaching offered' : undefined}
            aria-hidden={group > 0 ? 'true' : undefined}
          >
            {STREAMS.map((stream, index) => (
              <li key={stream}>
                <span className={index % 2 === 1 ? 'stream-word is-marked' : 'stream-word'}>{stream}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
