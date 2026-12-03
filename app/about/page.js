import AboutPage from '../../views/AboutPage';
import { pageMetadata } from '../../lib/seo';

export const metadata = pageMetadata('about', '/about');

export default function Page() {
  return <AboutPage />;
}
