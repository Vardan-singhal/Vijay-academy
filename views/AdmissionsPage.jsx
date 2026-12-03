import PageHero from '../components/PageHero';
import AdmissionEnquiry from '../components/AdmissionEnquiry';
import SessionBadge from '../components/SessionBadge';
import { ACADEMY } from '../data/siteData';

export default function AdmissionsPage() {
  return (
    <>
      <PageHero
        crumb="Admission Enquiry"
        title="Start Your Academic Journey Today"
        lead={`Admissions are open for the ${ACADEMY.session} session. Fill out the admission enquiry form for a free counseling session or visit our Hoshiarpur campus.`}
      >
        <SessionBadge id="admissions-ring" />
      </PageHero>
      <AdmissionEnquiry />
    </>
  );
}
