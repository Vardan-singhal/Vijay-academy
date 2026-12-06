import ResultsPage from '../../views/ResultsPage';
import { pageMetadata } from '../../lib/seo';
import { connection } from 'next/server';
import { publicContent } from '../../lib/server/content';

export const metadata = pageMetadata('results', '/results');

export default async function Page() {
  await connection();
  return <ResultsPage results={await publicContent('results')} />;
}
