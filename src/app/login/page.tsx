import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login — GuideMarket",
  description: "Sign in to your GuideMarket account.",
};

export default function LoginPage() {
  return (
    <main className="bg-white">
      <AuthShell>
        <LoginForm />
      </AuthShell>
    </main>
  );
}
