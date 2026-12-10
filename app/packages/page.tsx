import { getDB } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import PackageCard from '@/components/PackageCard';
import DashboardShell from '@/components/DashboardShell';
import AdminShell from '@/components/AdminShell';
import { PageHeader } from '@/components/shell';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const [db, user] = await Promise.all([getDB(), getCurrentUser()]);
  const pkgs = db.packages.filter(p => p.isActive);

  const grid = pkgs.length === 0 ? (
    <div className="card p-10 sm:p-12 mt-10 text-center">
      <p className="text-ink font-semibold text-lg">No packages available yet</p>
      <p className="text-slate-500 mt-2 leading-6">Please check back soon — new RDP packages are on the way.</p>
    </div>
  ) : (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
      {pkgs.map(p => <PackageCard key={p.id} p={p} />)}
    </div>
  );

  // Logged-in users (New Order flow) stay inside the sidebar shell design.
  if (user) {
    const Shell = user.role === 'admin' ? AdminShell : DashboardShell;
    return (
      <Shell>
        <div>
          <PageHeader title="New Order" />
          <p className="text-slate-500 leading-6 -mt-3">Choose an RDP package to order. All prices in USD.</p>
          {grid}
        </div>
      </Shell>
    );
  }

  // Public marketing page for logged-out visitors.
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <h1 className="page-title !text-4xl">RDP Packages</h1>
      <p className="text-slate-500 mt-3 leading-6">All prices in USD.</p>
      {grid}
    </div>
  );
}
