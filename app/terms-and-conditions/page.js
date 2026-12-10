import LegalPage from '../../components/LegalPage';
import { TERMS_SECTIONS } from '../../data/legalPages';
import { legalMetadata } from '../../lib/seo';

export const metadata = legalMetadata('terms');

export default function Page() {
  return <LegalPage kind="terms" sections={TERMS_SECTIONS} />;
}
