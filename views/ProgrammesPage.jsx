import PageHero from '../components/PageHero';
import CourseExplorer from '../components/CourseExplorer';
import BatchTable from '../components/BatchTable';
import CtaBand from '../components/CtaBand';
import { MEDIA } from '../data/media';

export default function ProgrammesPage() {
  return (
    <>
      <PageHero
        crumb="Academic Programmes"
        index="03"
        title="Three wings. One structured path to results."
        lead="Explore every course by academic wing: subjects, batch timings, eligibility and highlights. Then enquire about a specific batch in one click."
        image={MEDIA.wings.senior}
      />

      <section id="explorer" className="section section--ivory" aria-label="Programme explorer">
        <div className="container">
          <CourseExplorer />
        </div>
      </section>

      <BatchTable />
      <CtaBand />
    </>
  );
}
