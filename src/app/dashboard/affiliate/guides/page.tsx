import type { Metadata } from "next";
import { AffiliateNav } from "@/components/affiliate/AffiliateNav";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { GetAffiliateLinkButton } from "@/components/affiliate/GetAffiliateLinkButton";
import { requireAffiliate } from "@/lib/profile";
import { getPromotableGuides } from "@/lib/affiliate/guides";
import { formatGuidePrice } from "@/lib/guides/format";
import { formatCents } from "@/lib/commerce/money";
import { majorUnitsToCents } from "@/lib/commerce/money";

export const metadata: Metadata = {
  title: "Promote Guides",
};

export default async function AffiliateGuidesPage() {
  await requireAffiliate();

  let guides: Awaited<ReturnType<typeof getPromotableGuides>> = [];
  let loadError = false;
  try {
    guides = await getPromotableGuides();
  } catch {
    loadError = true;
  }

  return (
    <main className="space-y-8">
      <AffiliateNav />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Promote Guides
        </h1>
        <p className="mt-1 text-slate-500">
          Only published guides that allow affiliates are listed. You never get
          access to private PDF files.
        </p>
      </div>

      {loadError ? (
        <DashboardCard>
          <p className="text-sm text-slate-600" role="alert">
            We couldn&apos;t load promotable guides right now.
          </p>
        </DashboardCard>
      ) : guides.length === 0 ? (
        <DashboardCard>
          <p className="text-sm text-slate-500">
            No guides are currently open for affiliate promotion.
          </p>
        </DashboardCard>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => {
            const exampleCommission =
              guide.price != null
                ? Math.floor(
                    (majorUnitsToCents(guide.price) * guide.commissionBps) /
                      10_000,
                  )
                : 0;
            return (
              <li key={guide.id}>
                <DashboardCard className="h-full">
                  <div className="mb-3 aspect-[16/10] overflow-hidden rounded-xl bg-slate-100">
                    {guide.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={guide.coverImageUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <h2 className="font-semibold text-slate-900">{guide.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                    {guide.shortDescription ?? "No short description."}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    {formatGuidePrice(guide.price, guide.currency)} · by{" "}
                    {guide.creatorName}
                  </p>
                  <p className="mt-1 text-sm font-medium text-brand-700">
                    Commission {(guide.commissionBps / 100).toFixed(2)}%
                    {guide.price != null
                      ? ` (~${formatCents(exampleCommission, guide.currency)})`
                      : ""}
                  </p>
                  <div className="mt-4">
                    <GetAffiliateLinkButton guideId={guide.id} />
                  </div>
                </DashboardCard>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
