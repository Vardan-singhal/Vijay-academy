'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { STATS } from '../data/siteData';
import { animateCount } from '../lib/motion';

/** The academy's three headline figures, counting up as they enter the viewport. */
export default function StatsBand() {
  const scope = useRef(null);

  useGSAP(
    () => {
      scope.current.querySelectorAll('.stat-num').forEach((el) => {
        animateCount(el, Number(el.dataset.count), { suffix: el.dataset.suffix ?? '', trigger: el });
      });
    },
    { scope },
  );

  return (
    <div className="stats-band grain" ref={scope}>
      <div className="container stats-grid">
        {STATS.map((stat) => (
          <div className="stat reveal" key={stat.label}>
            <p className="stat-num" data-count={stat.value} data-suffix={stat.suffix}>
              {stat.value}
              {stat.suffix}
            </p>
            <p className="stat-label">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
