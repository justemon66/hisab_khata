"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

const titles: Record<string, string> = {
  "/": "হিসাব খাতা",
  "/login": "সাইন ইন | হিসাব খাতা",
  "/forgot-password": "পাসওয়ার্ড ভুলে গেছেন | হিসাব খাতা",
  "/reset-password": "পাসওয়ার্ড রিসেট | হিসাব খাতা",
  "/dashboard": "হিসাব খাতা",
  "/users": "ব্যবহারকারী | হিসাব খাতা",
};

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function PageTitleSync() {
  const pathname = usePathname();

  useIsomorphicLayoutEffect(() => {
    const title = titles[pathname];
    if (title) document.title = title;
  }, [pathname]);

  return null;
}
