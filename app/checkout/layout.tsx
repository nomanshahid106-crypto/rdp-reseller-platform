import { getCurrentUser } from '@/lib/auth';
import DashboardShell from '@/components/DashboardShell';
import AdminShell from '@/components/AdminShell';

export const dynamic = 'force-dynamic';

/* Checkout renders inside the sidebar shell for logged-in users (the
   New Order flow); logged-out visitors keep the plain public layout and
   are sent to /login by the checkout page itself when they try to buy. */
export default async function CheckoutLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) return <>{children}</>;
  const Shell = user.role === 'admin' ? AdminShell : DashboardShell;
  return <Shell>{children}</Shell>;
}
