import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import SectionHeader from './SectionHeader';
import { COURSES, WINGS } from '../data/siteData';
import { programmeLink } from '../lib/links';

/** Every course with its timings and eligibility in one scannable table. */
export default function BatchTable() {
  return (
    <section className="section section--white" aria-labelledby="batches-title">
      <div className="container">
        <SectionHeader id="batches-title" index="02" eyebrow="Batch timings" title="Every batch at a glance.">
          Timings and eligibility for every course. Select a course to open its full details.
        </SectionHeader>

        <div className="reveal">
          <table className="batch-table">
            <caption className="sr-only">Batch timings and eligibility for every course</caption>
            <thead>
              <tr>
                <th scope="col">Course</th>
                <th scope="col">Batch timings</th>
                <th scope="col">Eligibility</th>
                <th scope="col">
                  <span className="sr-only">Open course details</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {COURSES.map((course) => {
                const wing = WINGS.find((item) => item.id === course.wing);
                const to = { ...programmeLink(course.wing, course.id), hash: '#explorer' };
                return (
                  <tr key={course.id}>
                    <th scope="row">
                      <Link href={to}>{course.title}</Link>
                      <span className="batch-wing">{wing.name}</span>
                    </th>
                    <td data-label="Batch timings">{course.timings}</td>
                    <td data-label="Eligibility">{course.eligibility}</td>
                    <td className="batch-open">
                      <Link href={to} aria-label={`Open details of ${course.title}`}>
                        <ArrowUpRight size={20} aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
