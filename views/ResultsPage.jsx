import PageHero from '../components/PageHero';
import ResultsBoard from '../components/ResultsBoard';
import CtaBand from '../components/CtaBand';

export default function ResultsPage({ results } = {}) {
  return (
    <>
      <PageHero
        crumb="Results & Achievers"
        index="04"
        title="Star Results & Achievers"
        lead="Consistent board toppers and competitive exam qualifiers, automatically ranked by highest score."
      />

      <section className="section section--teal grain results" aria-labelledby="results-list-title">
        <div className="results-watermark" aria-hidden="true">
          <span data-scrub-x="-16">Hall of Fame · Hall of Fame · Hall of Fame</span>
        </div>
        <div className="container">
          <h2 className="sr-only" id="results-list-title">
            Ranked results
          </h2>
          <ResultsBoard records={results} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
