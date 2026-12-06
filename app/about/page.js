import AboutPage from '../../views/AboutPage';
import { pageMetadata } from '../../lib/seo';
import { connection } from 'next/server';
import { publicContent } from '../../lib/server/content';

export const metadata = pageMetadata('about', '/about');

export default async function Page() {
  await connection();
  const faculty = await publicContent('faculty');
  return <AboutPage director={faculty.find(member => member.id === 'dilpreet-walia')} />;
}
