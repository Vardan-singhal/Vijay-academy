import AdmissionsPage from '../../views/AdmissionsPage';
import { pageMetadata } from '../../lib/seo';
import { connection } from 'next/server';

export const metadata = pageMetadata('admissions', '/admissions');

export default async function Page() {
  await connection();
  return <AdmissionsPage />;
}
