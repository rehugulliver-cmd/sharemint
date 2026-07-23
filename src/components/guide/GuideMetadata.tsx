import {
  BookOpen,
  Download,
  FileText,
  Globe,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Scale,
} from "lucide-react";
import type { GuideMetadataInfo } from "@/types/guideDetail";

type GuideMetadataProps = {
  metadata: GuideMetadataInfo;
};

const metadataItems = [
  { key: "download", label: "Instant Download", icon: Download, value: "Yes" },
  { key: "payment", label: "Secure Payment", icon: ShieldCheck, value: "SSL Encrypted" },
  { key: "guarantee", label: "Money-back Guarantee", icon: Scale, value: "30 Days" },
] as const;

export function GuideMetadata({ metadata }: GuideMetadataProps) {
  const details = [
    { label: "License Type", icon: FileText, value: metadata.licenseType },
    { label: "Last Updated", icon: RefreshCw, value: metadata.lastUpdated },
    { label: "Language", icon: Globe, value: metadata.language },
    { label: "Difficulty", icon: BookOpen, value: metadata.difficulty },
    { label: "Pages", icon: FileText, value: metadata.pages.toString() },
    { label: "File Size", icon: HardDrive, value: metadata.fileSize },
  ];

  return (
    <aside className="space-y-4 lg:sticky lg:top-24">
      <div className="rounded-2xl bg-white p-5 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Purchase Protection
        </h3>
        <ul className="mt-4 space-y-3">
          {metadataItems.map(({ key, label, icon: Icon, value }) => (
            <li key={key} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-900">{label}</p>
                <p className="text-xs text-slate-500">{value}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-md shadow-slate-200/60 ring-1 ring-slate-100">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Guide Details
        </h3>
        <dl className="mt-4 space-y-3">
          {details.map(({ label, icon: Icon, value }) => (
            <div key={label} className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-sm text-slate-500">
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </dt>
              <dd className="text-right text-sm font-medium text-slate-900">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
