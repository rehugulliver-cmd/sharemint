import type { Metadata } from "next";
import { AffiliateNav } from "@/components/affiliate/AffiliateNav";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { CopyLinkButton } from "@/components/affiliate/CopyLinkButton";
import { requireAffiliate } from "@/lib/profile";
import { getAffiliateLinksForCurrentUser } from "@/lib/affiliate/links";
import { formatCents } from "@/lib/commerce/money";
import { formatGuidePrice } from "@/lib/guides/format";
import { DASHBOARD_AFFILIATE_GUIDES_PATH } from "@/lib/routes";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "My Affiliate Links",
};

export default async function AffiliateLinksPage() {
  await requireAffiliate();

  let links: Awaited<ReturnType<typeof getAffiliateLinksForCurrentUser>> = [];
  let loadError = false;
  try {
    links = await getAffiliateLinksForCurrentUser();
  } catch {
    loadError = true;
  }

  return (
    <main className="space-y-8">
      <AffiliateNav />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          My Links
        </h1>
        <p className="mt-1 text-slate-500">
          Your unique referral links, clicks, conversions, and earnings.
        </p>
      </div>

      {loadError ? (
        <DashboardCard>
          <p className="text-sm text-slate-600" role="alert">
            We couldn&apos;t load your links right now.
          </p>
        </DashboardCard>
      ) : links.length === 0 ? (
        <DashboardCard>
          <p className="text-sm text-slate-500">
            You have not created any affiliate links yet.
          </p>
          <Button href={DASHBOARD_AFFILIATE_GUIDES_PATH} className="mt-4">
            Promote Guides
          </Button>
        </DashboardCard>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
          {links.map((link) => (
            <li
              key={link.id}
              className="flex flex-wrap items-center gap-4 px-5 py-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900">
                  {link.guide?.title ?? "Guide"}
                </p>
                <p className="mt-1 break-all text-xs text-slate-500">
                  {link.absoluteUrl ?? link.code}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {link.guide
                    ? formatGuidePrice(link.guide.price, link.guide.currency)
                    : "—"}
                  {" · "}
                  Commission {(link.commissionBps / 100).toFixed(2)}%
                  {" · "}
                  {link.clicks} clicks · {link.conversions} conversions ·{" "}
                  {formatCents(
                    link.earningsCents,
                    link.guide?.currency ?? "NZD",
                  )}
                </p>
              </div>
              {link.absoluteUrl ? (
                <CopyLinkButton url={link.absoluteUrl} />
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
