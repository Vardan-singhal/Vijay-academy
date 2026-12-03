import FacultyPage from '../../views/FacultyPage';
import { pageMetadata } from '../../lib/seo';

export const metadata = pageMetadata('faculty', '/faculty');

export default function Page() {
  return <FacultyPage />;
}
