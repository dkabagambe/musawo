import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';
import { UserRole } from '@prisma/client';
import MaintenanceControl from './MaintenanceControl';

export const metadata = {
  title: 'Maintenance Mode - IT Admin',
  description: 'System maintenance mode control',
};

export default async function MaintenanceModePage() {
  const session = await auth();

  if (!session?.user || session.user.role !== UserRole.SYSTEM_IT) {
    redirect('/login');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Maintenance Mode</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Control system-wide maintenance mode. Students and instructors will see a maintenance page while active.
        </p>
      </div>

      <MaintenanceControl userId={session.user.id} />
    </div>
  );
}
