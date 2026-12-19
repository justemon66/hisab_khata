"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthCard } from "@/components/AuthCard";
import { getErrorMessage } from "@/lib/api";
import { requestPasswordReset } from "@/lib/auth";

export default function ForgotPasswordForm() {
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
      setMessage(res || "এই ইমেইল ঠিকানা নিবন্ধিত থাকলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।");
    } catch (err) {
      // Keep UX safe/generic; show API message only when useful.
      setError(getErrorMessage(err, "রিসেট লিংক পাঠানো যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="পাসওয়ার্ড রিসেট করুন"
      subtitle="আপনার ইমেইল দিন। অ্যাকাউন্ট থাকলে আমরা রিসেট লিংক পাঠাব।"
      footer={
        <p>
          পাসওয়ার্ড মনে পড়েছে?{" "}
          <Link href="/login" className="font-semibold text-[#7de3a7] hover:text-[#a4eec0]">
            সাইন ইন করুন
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="label">ইমেইল ঠিকানা</label>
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
          {loading ? "লিংক পাঠানো হচ্ছে..." : "রিসেট লিংক পাঠান"}
        </button>
      </form>
    </AuthCard>
  );
}
