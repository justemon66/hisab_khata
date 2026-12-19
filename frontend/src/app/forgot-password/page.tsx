"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthCard } from "@/components/AuthCard";
import { getErrorMessage } from "@/lib/api";
import { requestPasswordReset } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setMessage(res || "If that email exists, a reset link has been sent.");
    } catch (err) {
      // Keep UX safe/generic; show API message only when useful.
      setError(getErrorMessage(err, "Could not send reset link. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your email and we’ll send a reset link if the account exists."
      footer={
        <p>
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-[#7de3a7] hover:text-[#a4eec0]">
            Back to sign in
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

        {message ? <p className="field-success" role="status">{message}</p> : null}
        {error ? <p className="field-error" role="alert">{error}</p> : null}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Sending reset link..." : "Send reset link"}
        </button>
      </form>
    </AuthCard>
  );
}
