"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthField, AuthSelect } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import {
  getDashboardPath,
  saveMockUser,
  type AccountType,
} from "@/lib/mockAuth";

const accountTypes = [
  { value: "customer", label: "Customer" },
  { value: "creator", label: "Creator" },
  { value: "affiliate", label: "Affiliate" },
];

export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    accountType: "customer" as AccountType,
    acceptTerms: false,
  });
  const [error, setError] = useState("");

  function updateField(
    field: keyof typeof form,
    value: string | boolean,
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!form.acceptTerms) {
      setError("Please accept the Terms of Service to continue.");
      return;
    }

    const user = {
      firstName: form.firstName.trim() || "User",
      lastName: form.lastName.trim(),
      email: form.email.trim() || "demo@guidemarket.com",
      accountType: form.accountType,
    };

    saveMockUser(user);
    router.push(getDashboardPath(form.accountType));
  }

  return (
    <div>
      <div className="mb-8 text-center lg:text-left">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Create Account
        </h1>
        <p className="mt-2 text-slate-600">
          Join GuideMarket and start your journey
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <AuthField
            label="First Name"
            name="firstName"
            autoComplete="given-name"
            placeholder="Jane"
            value={form.firstName}
            onChange={(e) => updateField("firstName", e.target.value)}
            required
          />
          <AuthField
            label="Last Name"
            name="lastName"
            autoComplete="family-name"
            placeholder="Smith"
            value={form.lastName}
            onChange={(e) => updateField("lastName", e.target.value)}
            required
          />
        </div>

        <AuthField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          required
        />

        <AuthField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
          value={form.password}
          onChange={(e) => updateField("password", e.target.value)}
          required
        />

        <AuthField
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Confirm your password"
          value={form.confirmPassword}
          onChange={(e) => updateField("confirmPassword", e.target.value)}
          error={
            error && form.password !== form.confirmPassword ? error : undefined
          }
          required
        />

        <AuthSelect
          label="Account Type"
          name="accountType"
          options={accountTypes}
          value={form.accountType}
          onChange={(e) =>
            updateField("accountType", e.target.value as AccountType)
          }
        />

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={form.acceptTerms}
            onChange={(e) => updateField("acceptTerms", e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-sm leading-relaxed text-slate-600">
            I accept the Terms of Service and Privacy Policy
          </span>
        </label>

        {error && form.password === form.confirmPassword && (
          <p className="text-sm text-rose-600">{error}</p>
        )}

        <Button type="submit" size="lg" className="w-full">
          Create Account
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-indigo-600 transition-colors hover:text-indigo-500"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
