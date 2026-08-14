import type { Metadata } from "next";
import {
  AccountPasswordForm,
  AccountProfileForm,
} from "@/components/account/AccountProfileForm";
import { AccountSection } from "@/components/account/AccountSection";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { requireUser } from "@/lib/profile";

export const metadata: Metadata = {
  title: "My Account",
};

export default async function AccountSettingsPage() {
  const currentUser = await requireUser();

  return (
    <main className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          My Account
        </h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Manage your ShareMint account details and sign-in security.
        </p>
      </div>

      <AccountSection title="Profile details">
        <AccountProfileForm
          profile={currentUser.profile}
          email={currentUser.email}
        />
      </AccountSection>

      <AccountSection title="Security">
        <AccountPasswordForm />
      </AccountSection>

      <AccountSection title="Session">
        <div className="rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
          <p className="mb-4 text-sm text-slate-500">
            Sign out of ShareMint on this device.
          </p>
          <SignOutButton />
        </div>
      </AccountSection>
    </main>
  );
}
