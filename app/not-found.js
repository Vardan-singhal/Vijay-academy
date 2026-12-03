import NotFoundPage from '../views/NotFoundPage';
import { pageMetadata } from '../lib/seo';

export const metadata = pageMetadata('notFound');

export default function NotFound() { return <NotFoundPage />; }
