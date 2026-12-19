"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AuthCard } from "@/components/AuthCard";
import { getErrorMessage } from "@/lib/api";
import { getUser, login } from "@/lib/auth";

export default function LoginForm() {
  const router = useRouter();
  const loginRef = useRef<HTMLInputElement>(null);
  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    getUser().then((user) => {
      if (!active) return;
      if (user) {
        router.replace("/dashboard");
        return;
      }
      setChecking(false);
    });
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!checking) {
      loginRef.current?.focus();
    }
  }, [checking]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(loginValue.trim(), password);
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err, "লগইন করা যায়নি। তথ্যগুলো যাচাই করুন।"));
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center px-4">
        <div className="card-surface w-full max-w-sm px-6 py-8 text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#3a3d43] border-t-[#00b24b]" />
          <p className="text-sm font-medium text-[#9aa1b1]">লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthCard
      title="স্বাগতম"
      subtitle="আপনার হিসাব, ব্যালেন্স ও বকেয়া পরিচালনা করতে সাইন ইন করুন।"
      footer={
        <p>
          পাসওয়ার্ড ভুলে গেছেন?{" "}
          <Link href="/forgot-password" className="font-semibold text-[#7de3a7] hover:text-[#a4eec0]">
            রিসেট করুন
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label htmlFor="login" className="label">ইউজারনেম</label>
          <input
            ref={loginRef}
            id="login"
            name="login"
            type="text"
            autoComplete="username"
            className="input-field"
            placeholder="আপনার ইউজারনেম লিখুন"
            value={loginValue}
            onChange={(e) => setLoginValue(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="password" className="label mb-0">পাসওয়ার্ড</label>
            <Link href="/forgot-password" className="text-xs font-medium text-[#9aa1b1] hover:text-[#f0f2f5]">
              পাসওয়ার্ড ভুলে গেছেন?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className="input-field pr-11"
              placeholder="আপনার পাসওয়ার্ড লিখুন"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#9aa1b1] transition-colors hover:bg-[#2a2d33] hover:text-[#f0f2f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(0,178,75,0.45)] disabled:opacity-60"
              aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
              aria-pressed={showPassword}
              disabled={loading}
              title={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                  <path d="M3 3l18 18" />
                  <path d="M10.58 10.58a2 2 0 1 0 2.83 2.83" />
                  <path d="M9.88 5.09A9.77 9.77 0 0 1 12 4.86c5 0 9.27 3.11 11 7.14a11.83 11.83 0 0 1-4.13 5.19" />
                  <path d="M6.61 6.61A11.82 11.82 0 0 0 1 12c1.73 4.03 6 7.14 11 7.14a9.77 9.77 0 0 0 5.39-1.61" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="2.8" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {error ? <p className="field-error" role="alert">{error}</p> : null}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "সাইন ইন হচ্ছে..." : "সাইন ইন"}
        </button>
      </form>
    </AuthCard>
  );
}
