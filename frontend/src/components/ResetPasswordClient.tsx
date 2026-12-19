"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AuthCard } from "@/components/AuthCard";
import { getErrorMessage } from "@/lib/api";
import { resetPassword } from "@/lib/auth";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const emailFromQuery = searchParams.get("email") || "";

  const [email, setEmail] = useState(emailFromQuery);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!token) {
      setError("This reset link is invalid or incomplete. Please request a new one.");
      return;
    }
    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword({
        token,
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });
      setMessage(res || "Password reset successful. You can now sign in.");
      setTimeout(() => router.replace("/login"), 1200);
    } catch (err) {
      setError(getErrorMessage(err, "Could not reset password. The link may be invalid or expired."));
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Set a new password"
      subtitle="Choose a strong new password for your Hisab Khata account."
      footer={
        <p>
          Back to{" "}
          <Link href="/login" className="font-semibold text-[#7de3a7] hover:text-[#a4eec0]">
            sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="label">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className="input-field"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="password" className="label">New password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            className="input-field"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="password_confirmation" className="label">Confirm new password</label>
          <input
            id="password_confirmation"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            className="input-field"
            placeholder="Re-enter your new password"
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            required
            minLength={8}
            disabled={loading}
          />
        </div>

        {!token ? <p className="field-error">Reset token is missing. Please use the link from your reset email.</p> : null}
        {message ? <p className="field-success" role="status">{message}</p> : null}
        {error ? <p className="field-error" role="alert">{error}</p> : null}

        <button type="submit" className="btn-primary w-full" disabled={loading || !token}>
          {loading ? "Updating password..." : "Update password"}
        </button>
      </form>
    </AuthCard>
  );
}

export default function ResetPasswordClient() {
  return (
    <Suspense
      fallback={
        <div className="app-shell flex min-h-screen items-center justify-center px-4">
          <div className="card-surface w-full max-w-sm px-6 py-8 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#3a3d43] border-t-[#00b24b]" />
            <p className="text-sm font-medium text-[#9aa1b1]">Loading...</p>
          </div>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
