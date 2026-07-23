"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthField } from "@/components/auth/AuthField";
import { SocialAuthButton } from "@/components/auth/SocialAuthButton";
import { Button } from "@/components/ui/Button";
import {
  getDashboardPath,
  getMockUser,
  saveMockUser,
  type AccountType,
} from "@/lib/mockAuth";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const existing = getMockUser();
    const accountType: AccountType = existing?.accountType ?? "customer";

    saveMockUser({
      firstName: existing?.firstName ?? "User",
      lastName: existing?.lastName ?? "",
      email: email.trim() || existing?.email || "demo@guidemarket.com",
      accountType,
    });

    if (!rememberMe) {
      // Mock auth always persists for demo flow; rememberMe is visual only.
    }

    router.push(getDashboardPath(accountType));
  }

  function handleSocialLogin(provider: string) {
    window.alert(
      `${provider} sign-in is coming soon. Mock authentication only.`,
    );
  }

  return (
    <div>
      <div className="mb-8 text-center lg:text-left">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome Back
        </h1>
        <p className="mt-2 text-slate-600">
          Sign in to your GuideMarket account
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <AuthField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Remember Me
          </label>
          <button
            type="button"
            onClick={() => window.alert("Password reset is coming soon.")}
            className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-500"
          >
            Forgot Password?
          </button>
        </div>

        <Button type="submit" size="lg" className="w-full">
          Login
        </Button>
      </form>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-4 text-slate-500">or continue with</span>
        </div>
      </div>

      <div className="space-y-3">
        <SocialAuthButton
          provider="google"
          onClick={() => handleSocialLogin("Google")}
        />
        <SocialAuthButton
          provider="microsoft"
          onClick={() => handleSocialLogin("Microsoft")}
        />
      </div>

      <p className="mt-8 text-center text-sm text-slate-600">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-indigo-600 transition-colors hover:text-indigo-500"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}
