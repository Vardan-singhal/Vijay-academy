import ProgrammesPage from '../../views/ProgrammesPage';
import { pageMetadata } from '../../lib/seo';
import { connection } from 'next/server';

export const metadata = pageMetadata('programmes', '/programmes');

export default async function Page() {
  await connection();
  return <ProgrammesPage />;
}
