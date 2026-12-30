import AdminDashboardClient from './dashboard-client';

// Admin data loads client-side after auth, so navigation may block on the shell.
export const instant = false;

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}
