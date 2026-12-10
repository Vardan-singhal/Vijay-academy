import Link from 'next/link';
import PageHero from './PageHero';
import { ACADEMY, mailLink, telLink } from '../data/siteData';
import { LEGAL_META, LEGAL_ROUTES, LEGAL_UPDATED } from '../data/legalPages';

export default function LegalPage({ kind, sections }) {
  const info = LEGAL_META[kind];
  return (
    <>
      <PageHero crumb={info.title} title={info.title} lead={info.description} />
      <section className="section section--white legal-page" aria-label={info.title}>
        <div className="container legal-layout">
          <nav className="legal-toc" aria-label={`${info.title} contents`}>
            <h2>On this page</h2>
            <ol>
              {sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}
            </ol>
          </nav>
          <article className="legal-content" aria-label={`${info.title} details`}>
            <p className="legal-updated">Last updated: <time dateTime={LEGAL_UPDATED}>10 December 2026</time></p>
            {sections.map((section, index) => (
              <section id={section.id} key={section.id} className="legal-section" aria-labelledby={`legal-${section.id}`}>
                <h2 id={`legal-${section.id}`}>{index + 1}. {section.title}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.items && <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>}
                {kind === 'privacy' && section.id === 'introduction' && (
                  <p>Reference: <a href="https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf" target="_blank" rel="noopener noreferrer">Official Digital Personal Data Protection Rules, 2025 (PDF)</a>.</p>
                )}
                {section.contact && (
                  <address>
                    <strong>{ACADEMY.name}</strong>
                    <p>{ACADEMY.address.full}</p>
                    <p>Email: <a href={mailLink}>{ACADEMY.email}</a></p>
                    <p>Telephone: <a href={telLink}>{ACADEMY.phoneDisplay}</a></p>
                  </address>
                )}
              </section>
            ))}
            <p className="legal-related">Also read: <Link href={LEGAL_ROUTES[kind === 'privacy' ? 'terms' : 'privacy']}>{LEGAL_META[kind === 'privacy' ? 'terms' : 'privacy'].title}</Link></p>
          </article>
        </div>
      </section>
    </>
  );
}
