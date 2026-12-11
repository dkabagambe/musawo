import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';
import { UserRole } from '@prisma/client';
import BreakGlassManager from './BreakGlassManager';

export const metadata = {
  title: 'Break-glass Requests - IT Admin',
  description: 'Emergency access to business data with Director approval',
};

export const dynamic = 'force-dynamic';

export default async function BreakGlassPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.SYSTEM_IT) {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Break-glass Emergency Access</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Request temporary read-only access to business data for troubleshooting. Requires Director approval and 2FA.
        </p>
      </div>

      <BreakGlassManager userId={session.user.id} />
    </div>
  );
}
