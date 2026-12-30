import { Suspense } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import { Spinner } from '@/components/ui/primitives';

// The admin panel authenticates and loads its data client-side, so navigations
// into it legitimately block on the auth shell instead of being instant.
export const instant = false;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-brand-50 text-brand-600">
          <Spinner className="h-7 w-7" />
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
