'use client';

import { useEffect, useState } from 'react';

/** Keeps long-lived pages current after New Year without turning the footer into a client component. */
export default function CopyrightYear({ initialYear }) {
  const [year, setYear] = useState(initialYear);
  useEffect(() => {
    const update = () => setYear(new Date().getFullYear());
    update();
    const timer = window.setInterval(update, 60 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);
  return year;
}
