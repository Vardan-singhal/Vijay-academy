import HomePage from '../views/HomePage';
import { pageMetadata } from '../lib/seo';

export const metadata = pageMetadata('home', '/');

export default function Page() {
  return <HomePage />;
}
