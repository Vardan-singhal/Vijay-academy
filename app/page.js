import HomePage from '../views/HomePage';
import { pageMetadata } from '../lib/seo';
import { connection } from 'next/server';
import { publicContent } from '../lib/server/content';

export const metadata = pageMetadata('home', '/');

export default async function Page() {
  await connection();
  const [faculty, results] = await Promise.all([publicContent('faculty'), publicContent('results')]);
  return <HomePage faculty={faculty} results={results} />;
}
