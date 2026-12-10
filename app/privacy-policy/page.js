import LegalPage from '../../components/LegalPage';
import { PRIVACY_SECTIONS } from '../../data/legalPages';
import { legalMetadata } from '../../lib/seo';

export const metadata = legalMetadata('privacy');

export default function Page() {
  return <LegalPage kind="privacy" sections={PRIVACY_SECTIONS} />;
}
