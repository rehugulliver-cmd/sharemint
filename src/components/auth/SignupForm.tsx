"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthField } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { DASHBOARD_PATH } from "@/lib/routes";
import { createClient } from "@/lib/supabase/client";
import type { ProfileInsert } from "@/types/profile";

export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function updateField(field: keyof typeof form, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim();
    const username = [firstName, lastName].filter(Boolean).join(" ") || "User";

    setIsLoading(true);

    try {
      const supabase = createClient();

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password: form.password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (!data.user) {
        setError("Account could not be created. Please try again.");
        return;
      }

      // New accounts can browse and buy immediately. Creator and affiliate
      // features are activated later — no role choice at signup.
      const profile: ProfileInsert = {
        id: data.user.id,
        username,
        email,
        first_name: firstName || null,
        last_name: lastName || null,
        creator_enabled: false,
        affiliate_enabled: false,
      };

      const { error: profileError } = await supabase
        .from("profiles")
        .insert(profile);

      if (profileError) {
        setError(profileError.message);
        return;
      }

      router.push(DASHBOARD_PATH);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-8 text-center lg:text-left">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Create Account
        </h1>
        <p className="mt-2 text-slate-600">
          Join ShareMint and start your journey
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
            disabled={isLoading}
          />
          <AuthField
            label="Last Name"
            name="lastName"
            autoComplete="family-name"
            placeholder="Smith"
            value={form.lastName}
            onChange={(e) => updateField("lastName", e.target.value)}
            required
            disabled={isLoading}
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
          disabled={isLoading}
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
          disabled={isLoading}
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
          disabled={isLoading}
        />

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={form.acceptTerms}
            onChange={(e) => updateField("acceptTerms", e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            disabled={isLoading}
          />
          <span className="text-sm leading-relaxed text-slate-600">
            I accept the Terms of Service and Privacy Policy
          </span>
        </label>

        {error && form.password === form.confirmPassword && (
          <p className="text-sm text-rose-600">{error}</p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? "Creating Account..." : "Create Account"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-brand-600 transition-colors hover:text-brand-500"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
