"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AuthField } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import {
  updateAccountProfileAction,
  updatePasswordAction,
  type AccountActionState,
} from "@/app/dashboard/settings/actions";
import type { Profile } from "@/types/profile";

const initialState: AccountActionState = { error: null };

type AccountProfileFormProps = {
  profile: Profile | null;
  email: string;
};

export function AccountProfileForm({ profile, email }: AccountProfileFormProps) {
  const [state, formAction, pending] = useActionState(
    updateAccountProfileAction,
    initialState,
  );
  const [dirty, setDirty] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!state.error) setDirty(false);
  }, [state]);

  return (
    <form
      action={formAction}
      onChange={() => setDirty(true)}
      className="space-y-5 rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800 sm:p-8"
    >
      <div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Profile
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          This is your ShareMint account — one login for browsing, buying, creating, and affiliating.
        </p>
      </div>

      <AuthField
        label="Email"
        name="email"
        type="email"
        value={email}
        disabled
        readOnly
      />
      <p className="!mt-1 text-xs text-slate-500">
        Email is managed by sign-in and cannot be changed here.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <AuthField
          label="First name"
          name="firstName"
          defaultValue={profile?.first_name ?? ""}
          disabled={pending}
          autoComplete="given-name"
        />
        <AuthField
          label="Last name"
          name="lastName"
          defaultValue={profile?.last_name ?? ""}
          disabled={pending}
          autoComplete="family-name"
        />
      </div>

      <AuthField
        label="Display name"
        name="username"
        defaultValue={profile?.username ?? ""}
        placeholder="How you appear on ShareMint"
        disabled={pending}
        error={state.fieldErrors?.username}
        autoComplete="nickname"
      />

      {state.error && (
        <p role="alert" className="text-sm text-rose-600">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm text-brand-700">
          {state.success}
        </p>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save Profile"}
        </Button>
        {dirty && !pending && (
          <span className="text-sm text-slate-500">Unsaved changes</span>
        )}
      </div>
    </form>
  );
}

export function AccountPasswordForm() {
  const [state, formAction, pending] = useActionState(
    updatePasswordAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-2xl bg-white p-6 shadow-md shadow-slate-200/60 ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800 sm:p-8"
    >
      <div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Password
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Update your password through Supabase Auth. Passwords are never stored in ShareMint tables.
        </p>
      </div>

      <AuthField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        disabled={pending}
        error={state.fieldErrors?.password}
      />
      <AuthField
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        disabled={pending}
        error={state.fieldErrors?.confirmPassword}
      />

      {state.error && (
        <p role="alert" className="text-sm text-rose-600">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm text-brand-700">
          {state.success}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Updating..." : "Update Password"}
      </Button>
    </form>
  );
}
