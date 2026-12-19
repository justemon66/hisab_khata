"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

const titles: Record<string, string> = {
  "/": "Hisab Khata",
  "/login": "Sign in | Hisab Khata",
  "/forgot-password": "Forgot password | Hisab Khata",
  "/reset-password": "Reset password | Hisab Khata",
  "/dashboard": "Hisab Khata",
  "/users": "Users | Hisab Khata",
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
