import AdminPanel from '../../components/admin/AdminPanel';
import { getSession } from '../../lib/server/auth';
import { databaseConfigured } from '../../database/connection.mjs';
import { connection } from 'next/server';

export default async function AdminPage() {
  await connection();
  let admin = null;
  let unavailable = false;
  try {
    admin = await getSession();
  } catch {
    unavailable = true;
  }
  return (
    <AdminPanel
      initialAdmin={admin}
      configured={databaseConfigured()}
      unavailable={unavailable}
    />
  );
}
