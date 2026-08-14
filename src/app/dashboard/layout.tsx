import { requireUser } from "@/lib/profile";
import { AccountNav } from "@/components/account/AccountNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = await requireUser();
  const creatorEnabled = currentUser.profile?.creator_enabled ?? false;
  const affiliateEnabled = currentUser.profile?.affiliate_enabled ?? false;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AccountNav
          creatorEnabled={creatorEnabled}
          affiliateEnabled={affiliateEnabled}
        />
        {children}
      </div>
    </div>
  );
}
