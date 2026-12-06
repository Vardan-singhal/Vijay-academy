import FacultyPage from '../../views/FacultyPage';
import { pageMetadata } from '../../lib/seo';
import { connection } from 'next/server';
import { publicContent } from '../../lib/server/content';

export const metadata = pageMetadata('faculty', '/faculty');

export default async function Page() {
  await connection();
  return <FacultyPage faculty={await publicContent('faculty')} />;
}
