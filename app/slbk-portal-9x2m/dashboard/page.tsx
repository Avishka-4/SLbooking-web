import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAccessToken } from '@/lib/jwt';
import AdminDashboard from '@/app/pages/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const cookieStore = await cookies();
  const token = cookieStore.get('slba_access')?.value;

  if (!token) {
    redirect('/slbk-portal-9x2m');
  }

  try {
    const payload = await verifyAccessToken(token);
    if (payload.role !== 'admin') {
      redirect('/');
    }
  } catch {
    redirect('/slbk-portal-9x2m');
  }

  return <AdminDashboard />;
}
