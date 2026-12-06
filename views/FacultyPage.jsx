import PageHero from '../components/PageHero';
import Faculty from '../components/Faculty';
import CtaBand from '../components/CtaBand';

export default function FacultyPage({ faculty } = {}) {
  return (
    <>
      <PageHero
        crumb="Our Faculty"
        index="05"
        title="Learn from Experienced PGT Subject Specialists"
        lead="Led by Prof. Dilpreet Walia, our faculty team blends deep subject mastery with approachable, exam-focused teaching."
      />
      <Faculty records={faculty} />
      <CtaBand />
    </>
  );
}
