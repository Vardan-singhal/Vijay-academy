'use client';

import { useMemo, useRef } from 'react';
import { useQueryParams } from '../lib/useQueryParams';
import { useGSAP } from '@gsap/react';
import { Search } from 'lucide-react';
import { RESULTS, RESULT_STREAMS, RESULT_YEARS } from '../data/siteData';
import { gsap, prefersReducedMotion } from '../lib/motion';

import { rankResults, Score, TopperCard, PodiumCard, ResultPhoto } from './ResultCards';

const pad = (value) => String(value).padStart(2, '0');

/**
 * Filterable leaderboard of every published result. The chosen year and stream are
 * kept in the page address (?year=…&stream=…) so a filtered view can be shared.
 */
export default function ResultsBoard({ records = RESULTS } = {}) {
  const [params, setParams] = useQueryParams();
  const listRef = useRef(null);
  const years = useMemo(() => [RESULT_YEARS[0], ...[...new Set(records.map(record => record.year))].sort().reverse().map(value => ({ value, label: `Session ${value}` }))], [records]);
  const streams = useMemo(() => {
    const values = new Set(records.map(record => record.stream));
    const known = RESULT_STREAMS.filter(option => option.value === 'all' || values.has(option.value));
    return [...known, ...[...values].filter(value => !RESULT_STREAMS.some(option => option.value === value)).map(value => ({ value, label: value }))];
  }, [records]);

  const yearParam = params.get('year');
  const streamParam = params.get('stream');
  const year = years.some((option) => option.value === yearParam) ? yearParam : 'all';
  const stream = streams.some((option) => option.value === streamParam) ? streamParam : 'all';

  const setFilters = (change) => {
    const next = { year, stream, ...change };
    const search = {};
    if (next.year !== 'all') search.year = next.year;
    if (next.stream !== 'all') search.stream = next.stream;
    setParams(search, { replace: true });
  };

  // Filter by year and stream, then sort by numeric score (highest first).
  const items = useMemo(
    () =>
      rankResults(
        records.filter(
          (record) => (year === 'all' || record.year === year) && (stream === 'all' || record.stream === stream),
        ),
      ),
    [year, stream, records],
  );

  const [topper, ...rest] = items;
  const podium = rest.slice(0, 2);
  const ranked = rest.slice(2);

  // Smooth entrance whenever the filter selection changes.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        '.topper, .podium-card, .rank-row, .results-empty',
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', clearProps: 'opacity,transform' },
      );
    },
    { dependencies: [year, stream], scope: listRef, revertOnUpdate: true },
  );

  return (
    <>
      <div className="filters">
        <div className="filter-group" role="group" aria-labelledby="filter-year-label">
          <span className="filter-label" id="filter-year-label">
            Academic year
          </span>
          {years.map((option) => (
            <button
              key={option.value}
              type="button"
              className="pill-btn"
              aria-pressed={year === option.value}
              onClick={() => setFilters({ year: option.value })}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="filter-group" role="group" aria-labelledby="filter-stream-label">
          <span className="filter-label" id="filter-stream-label">
            Stream / exam
          </span>
          {streams.map((option) => (
            <button
              key={option.value}
              type="button"
              className="pill-btn"
              aria-pressed={stream === option.value}
              onClick={() => setFilters({ stream: option.value })}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="results-meta" aria-live="polite">
        <span>
          Showing {items.length} of {records.length} records
        </span>
        <span>Ranked by score, highest first</span>
      </div>

      <div ref={listRef}>
        {items.length === 0 ? (
          <div className="results-empty" role="status">
            <Search size={36} strokeWidth={1.5} aria-hidden="true" />
            <h3>No results match this combination</h3>
            <p>Try selecting “All Academic Years” or “All Streams / Exams” to see every achiever.</p>
            <button type="button" className="btn btn--lime" onClick={() => setFilters({ year: 'all', stream: 'all' })}>
              Show all results
            </button>
          </div>
        ) : (
          <>
            <TopperCard record={topper} />

            {podium.length > 0 && (
              <ol className="podium" start={2}>
                {podium.map((record, index) => (
                  <PodiumCard key={record.id} record={record} rank={index + 2} />
                ))}
              </ol>
            )}

            {ranked.length > 0 && (
              <ol className="rank-list" start={4}>
                {ranked.map((record, index) => (
                  <li className="rank-row" key={record.id}>
                    <span className="rank-num" aria-label={`Rank ${index + 4}`}>
                      {pad(index + 4)}
                    </span>
                    <div>
                      <h3 className="rank-name">{record.name}</h3>
                      <ResultPhoto record={record} />
                      <p className="rank-meta">
                        {record.stream} · {record.year}
                        {record.course && <span> · {record.course}</span>}
                      </p>
                    </div>
                    <ul className="rank-achv">
                      {record.achievements.map((achievement) => (
                        <li key={achievement}>{achievement}</li>
                      ))}
                    </ul>
                    <p className="rank-score">
                      <Score text={record.scoreDisplay} />
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
    </>
  );
}
