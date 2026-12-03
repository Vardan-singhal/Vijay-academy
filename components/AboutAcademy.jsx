import Image from 'next/image';
import SectionHeader from './SectionHeader';
import { ABOUT, ACADEMY } from '../data/siteData';
import { MEDIA } from '../data/media';

/** Emphasises the founder's name where it appears in a paragraph. */
export function withFounder(text) {
  const parts = text.split(ACADEMY.founder);
  if (parts.length < 2) return text;
  return (
    <>
      {parts[0]}
      <strong>{ACADEMY.founder}</strong>
      {parts.slice(1).join(ACADEMY.founder)}
    </>
  );
}

/** Overlapping photographs with the founder note, shared by the Home and About pages. */
export function AboutVisual() {
  return (
    <div className="about-visual">
      <div className="about-img-main parallax reveal-mask">
        <Image
          className="parallax-img"
          src={MEDIA.aboutStudy.src}
          alt={MEDIA.aboutStudy.alt}
          width={MEDIA.aboutStudy.width}
          height={MEDIA.aboutStudy.height}
          loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw"
        />
      </div>

      <div className="about-img-second reveal-mask">
        <Image
          src={MEDIA.aboutMentor.src}
          alt={MEDIA.aboutMentor.alt}
          width={MEDIA.aboutMentor.width}
          height={MEDIA.aboutMentor.height}
          loading="lazy" sizes="(min-width: 1024px) 50vw, 100vw"
        />
      </div>

      <div className="about-note reveal">
        <span>Founded and led by</span>
        <strong>{ACADEMY.founder}</strong>
        <span>
          {ACADEMY.city}, {ACADEMY.state}
        </span>
      </div>
    </div>
  );
}

/** The academy's story and teaching approach in full (About page). */
export default function AboutAcademy() {
  const [lead, ...paragraphs] = ABOUT.paragraphs;

  return (
    <section className="section section--ivory" aria-labelledby="approach-title">
      <div className="container about-grid">
        <AboutVisual />

        <div className="about-copy">
          <SectionHeader
            id="approach-title"
            index="01"
            eyebrow="Our approach"
            title="Every student has unique potential."
          />

          <p className="about-lead reveal">{withFounder(lead)}</p>

          {paragraphs.map((text) => (
            <p className="about-text reveal" key={text.slice(0, 32)}>
              {text}
            </p>
          ))}

          <ul className="feature-list reveal-group" aria-label="How the academy teaches">
            {ABOUT.focusAreas.map((item, index) => (
              <li className="feature-item" key={item}>
                <span className="num">{String(index + 1).padStart(2, '0')}</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
