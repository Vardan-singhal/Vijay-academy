import PageHero from '../components/PageHero';
import AboutAcademy from '../components/AboutAcademy';
import StatsBand from '../components/StatsBand';
import Infrastructure from '../components/Infrastructure';
import CtaBand from '../components/CtaBand';
import { MEDIA } from '../data/media';

export default function AboutPage({ director } = {}) {
  return (
    <>
      <PageHero
        crumb="About Academy"
        index="02"
        title="Where Academic Discipline Meets Personalized Mentorship"
        lead="Small batches, PGT subject specialists and transparent progress reports for every learner, in Hoshiarpur, Punjab."
        image={MEDIA.classroom}
      />
      <AboutAcademy director={director} />
      <StatsBand />
      <Infrastructure />
      <CtaBand />
    </>
  );
}
