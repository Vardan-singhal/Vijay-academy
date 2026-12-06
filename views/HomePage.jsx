import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Hero from '../components/Hero';
import StreamBand from '../components/StreamBand';
import StatsBand from '../components/StatsBand';
import SectionHeader from '../components/SectionHeader';
import CtaBand from '../components/CtaBand';
import { AboutVisual, withFounder } from '../components/AboutAcademy';
import { FEATURE_ICONS } from '../lib/featureIcons';
import { Portrait } from '../components/Faculty';
import { PodiumCard, TopperCard, rankResults } from '../components/ResultCards';
import { ABOUT, COURSES, FACULTY, INFRASTRUCTURE, RESULTS, ROUTES, WINGS } from '../data/siteData';
import { MEDIA } from '../data/media';
import { programmeLink } from '../lib/links';

/** Introduction to the academy, leading to the About page. */
function HomeAbout({ director }) {
  const [lead] = ABOUT.paragraphs;

  return (
    <section className="section section--ivory" aria-labelledby="home-about-title">
      <div className="container about-grid">
        <AboutVisual director={director} />

        <div className="about-copy">
          <SectionHeader
            id="home-about-title"
            index="01"
            eyebrow="About Vijay Academy"
            title="Where Academic Discipline Meets Personalized Mentorship"
          />
          <p className="about-lead reveal">{withFounder(lead)}</p>
          <div className="reveal">
            <Link href={ROUTES.about} className="btn btn--primary">
              About the academy <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The three academic wings, each opening the programme explorer on that wing. */
function HomeProgrammes() {
  return (
    <section className="section section--white" aria-labelledby="home-programmes-title">
      <div className="container">
        <div className="split-head">
          <SectionHeader
            id="home-programmes-title"
            index="02"
            eyebrow="Academic Programmes"
            title="Three wings. One structured path to results."
          >
            Coaching for Classes 9th–12th across Medical, Non-Medical and Commerce, with dedicated NEET, JEE and
            NDA preparation.
          </SectionHeader>
          <div className="reveal">
            <Link href={ROUTES.programmes} className="btn btn--primary">
              All programmes <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <ul className="wing-cards reveal-group">
          {WINGS.map((wing) => (
            <li key={wing.id}>
              <Link href={programmeLink(wing.id)} className={`wing-card wing-card--${wing.id}`}>
                <span className="wing-card-top">
                  <span className="wing-card-num">{wing.number}</span>
                  <ArrowUpRight size={28} aria-hidden="true" />
                </span>
                <strong className="wing-card-name">{wing.name}</strong>
                <span className="wing-card-range">{wing.range}</span>
                <span className="wing-card-summary">{wing.summary}</span>
                <span className="wing-card-list">
                  {COURSES.filter((course) => course.wing === wing.id).map((course) => (
                    <span key={course.id}>{course.title}</span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The four infrastructure features, leading to the full story on the About page. */
function HomeEnvironment() {
  return (
    <section className="section section--ivory" aria-labelledby="home-environment-title">
      <div className="container env-grid">
        <figure className="env-figure parallax reveal-mask">
          <Image
            className="parallax-img"
            src={MEDIA.classroom.src}
            alt={MEDIA.classroom.alt}
            width={MEDIA.classroom.width}
            height={MEDIA.classroom.height}
            loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </figure>

        <div className="env-copy">
          <SectionHeader
            id="home-environment-title"
            index="03"
            eyebrow="Infrastructure & Learning Environment"
            title="A learning environment built for focus and accountability."
          />

          <ol className="env-list reveal-group">
            {INFRASTRUCTURE.map((item) => {
              const Icon = FEATURE_ICONS[item.id];
              return (
                <li key={item.id}>
                  <span className="env-icon">
                    <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </li>
              );
            })}
          </ol>

          <div className="reveal">
            <Link href={{ pathname: ROUTES.about, hash: '#infrastructure' }} className="btn btn--ghost">
              See the learning environment <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The three highest-ranked results, leading to the full Results page. */
function HomeResults({ records }) {
  const [topper, ...podium] = rankResults(records).slice(0, 3);

  return (
    <section className="section section--teal grain results" aria-labelledby="home-results-title">
      <div className="results-watermark" aria-hidden="true">
        <span data-scrub-x="-16">Hall of Fame · Hall of Fame · Hall of Fame</span>
      </div>

      <div className="container">
        <div className="split-head">
          <SectionHeader id="home-results-title" index="04" eyebrow="Hall of Fame" title="Star Results & Achievers">
            Consistent board toppers and competitive exam qualifiers, automatically ranked by highest score.
          </SectionHeader>
          <div className="reveal">
            <Link href={ROUTES.results} className="btn btn--lime">
              View all results <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="results-meta">
          <span>
            Top {topper ? podium.length + 1 : 0} of {records.length} published results
          </span>
          <span>Ranked by score, highest first</span>
        </div>

        <div className="reveal">
          {topper ? <TopperCard record={topper} /> : <p>No results have been published yet.</p>}
          <ol className="podium" start={2}>
            {podium.map((record, index) => (
              <PodiumCard key={record.id} record={record} rank={index + 2} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** The founder and teaching team at a glance, leading to the Faculty page. */
function HomeFaculty({ records }) {
  return (
    <section className="section section--ivory" aria-labelledby="home-faculty-title">
      <div className="container">
        <div className="split-head">
          <SectionHeader
            id="home-faculty-title"
            index="05"
            eyebrow="Our Faculty"
            title="Learn from Experienced PGT Subject Specialists"
          >
            Led by Prof. Dilpreet Walia, our faculty team blends deep subject mastery with approachable,
            exam-focused teaching.
          </SectionHeader>
          <div className="reveal">
            <Link href={ROUTES.faculty} className="btn btn--primary">
              Meet the faculty <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <ul className="faculty-strip reveal-group">
          {records.map((member) => (
            <li key={member.id}>
              <Link href={ROUTES.faculty} className="faculty-chip">
                <Portrait member={member} />
                <strong>{member.name}</strong>
                <span className="chip-role">{member.role}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function HomePage({ faculty = FACULTY, results = RESULTS } = {}) {
  return (
    <>
      <Hero />
      <StreamBand />
      <HomeAbout director={faculty.find(member => member.id === 'dilpreet-walia')} />
      <StatsBand />
      <HomeProgrammes />
      <HomeEnvironment />
      <HomeResults records={results} />
      <HomeFaculty records={faculty} />
      <CtaBand />
    </>
  );
}
