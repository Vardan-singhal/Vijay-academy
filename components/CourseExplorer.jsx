'use client';

import Image from 'next/image';
import { useMemo, useRef } from 'react';
import Link from 'next/link';
import { useQueryParams } from '../lib/useQueryParams';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Check,
  Clock,
  Compass,
  FlaskConical,
  Landmark,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { COURSES, WINGS } from '../data/siteData';
import { MEDIA } from '../data/media';
import { enquiryLink } from '../lib/links';
import { gsap, prefersReducedMotion } from '../lib/motion';

/** A distinct mark for every academic stream. */
const COURSE_ICONS = {
  'foundation-board-excellence': BookOpen,
  'science-medical-non-medical': FlaskConical,
  'commerce-stream': Landmark,
  'neet-ug': Stethoscope,
  'jee-main-advanced': Atom,
  'nda-written': Compass,
};

const pad = (value) => String(value).padStart(2, '0');
const coursesOf = (wingId) => COURSES.filter((course) => course.wing === wingId);

/**
 * Interactive programme explorer. The open wing and course are kept in the page
 * address (?wing=…&course=…), so any course can be linked to, bookmarked or shared.
 */
export default function CourseExplorer() {
  const [params, setParams] = useQueryParams();
  const scopeRef = useRef(null);

  const wing = WINGS.find((item) => item.id === params.get('wing')) ?? WINGS[0];
  const wingCourses = useMemo(() => coursesOf(wing.id), [wing.id]);
  const course = wingCourses.find((item) => item.id === params.get('course')) ?? wingCourses[0];
  const CourseIcon = COURSE_ICONS[course.id] ?? BookOpen;
  const figure = MEDIA.wings[wing.id];
  const ctaVariant = wing.id === 'competitive' ? 'btn--lime' : 'btn--primary';

  const open = (wingId, courseId) => {
    const next = { wing: wingId };
    if (courseId) next.course = courseId;
    setParams(next, { replace: true });
  };

  // Wing change: course tabs step in and the photograph settles.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        '.course-tab',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', clearProps: 'opacity,transform' },
      );
      gsap.fromTo(
        '.detail-figure img',
        { opacity: 0, scale: 1.12 },
        { opacity: 1, scale: 1, duration: 1.2, ease: 'power3.out', clearProps: 'opacity,transform' },
      );
    },
    { dependencies: [wing.id], scope: scopeRef, revertOnUpdate: true },
  );

  // Course change: the detail content rises in, one block after another.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        '.detail-body > *',
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out', clearProps: 'opacity,transform' },
      );
    },
    { dependencies: [course.id], scope: scopeRef, revertOnUpdate: true },
  );

  return (
    <div className="programme-explorer" ref={scopeRef}>
      <div className="wing-tabs" role="group" aria-label="Academic wings">
        {WINGS.map((item) => {
          const count = coursesOf(item.id).length;
          return (
            <button
              key={item.id}
              type="button"
              className="wing-tab"
              data-wing={item.id}
              aria-pressed={item.id === wing.id}
              onClick={() => open(item.id)}
            >
              <span className="wing-top">
                <span className="wing-num">{item.number}</span>
                <span className="wing-count">
                  {count} {count === 1 ? 'course' : 'courses'}
                </span>
              </span>
              <span className="wing-name">{item.name}</span>
              <span className="wing-range">{item.range}</span>
              <span className="wing-summary">{item.summary}</span>
            </button>
          );
        })}
      </div>

      <div className={`course-stage theme-${wing.id}`}>
        <div className="course-tabs" role="group" aria-label={`${wing.name} courses`}>
          {wingCourses.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className="course-tab"
              aria-pressed={item.id === course.id}
              onClick={() => open(wing.id, item.id)}
            >
              <span className="course-tab-num">{pad(index + 1)}</span>
              <span>{item.title}</span>
            </button>
          ))}
        </div>

        <article className="course-detail" aria-live="polite" aria-labelledby="course-detail-title">
          <div className="detail-body">
            <div className="detail-kicker">
              <span className="detail-icon">
                <CourseIcon size={22} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="kicker-text">
                <span>{wing.name}</span>
                <span className="kicker-sep" aria-hidden="true" />
                <span>{course.classes}</span>
              </span>
            </div>

            <h2 className="detail-title" id="course-detail-title">
              {course.title}
            </h2>

            <div>
              <p className="detail-label">Subjects</p>
              <ul className="chip-list">
                {course.subjects.map((subject) => (
                  <li className="chip" key={subject}>
                    {subject}
                  </li>
                ))}
              </ul>
            </div>

            <div className="detail-meta">
              <div className="meta-card">
                <p className="detail-label">
                  <Clock size={14} aria-hidden="true" /> Batch timings
                </p>
                <strong>{course.timings}</strong>
              </div>
              <div className="meta-card">
                <p className="detail-label">
                  <UserCheck size={14} aria-hidden="true" /> Eligibility
                </p>
                <strong>{course.eligibility}</strong>
              </div>
            </div>

            <div>
              <p className="detail-label">Course highlights</p>
              <ul className="highlight-list">
                {course.highlights.map((highlight) => (
                  <li key={highlight}>
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            <div className="detail-actions">
              {course.enquiry.map((option) => (
                <Link key={option.option} className={`btn ${ctaVariant}`} href={enquiryLink(option.option, course.id)}>
                  {option.label} <ArrowRight size={18} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <figure className="detail-figure">
            <Image
              key={wing.id}
              src={figure.src}
              alt={figure.alt}
              width={figure.width}
              height={figure.height}
              loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw"
            />
            <span className="detail-figure-num" aria-hidden="true">
              {wing.number}
            </span>
          </figure>
        </article>
      </div>
    </div>
  );
}
