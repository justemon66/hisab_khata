"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function isModifiedClick(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

function sameRoute(nextUrl: URL) {
  const current = `${window.location.pathname}${window.location.search}`;
  const next = `${nextUrl.pathname}${nextUrl.search}`;
  return next === current;
}

export function RouteProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams?.toString() ?? ""}`;
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<number | null>(null);
  const lastRouteRef = useRef(routeKey);

  const start = () => {
    // Defer state updates: history.pushState/replaceState can be invoked by
    // React/Next internals during an insertion-effect phase, where sync
    // setState triggers "useInsertionEffect must not schedule updates".
    queueMicrotask(() => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setVisible(true);
      setActive(true);
    });
  };

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (isModifiedClick(event)) return;
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (sameRoute(url)) return;

      start();
    };

    const startIfPathChange = (url?: string | URL | null) => {
      if (!url) return;
      try {
        const next = new URL(String(url), window.location.href);
        if (next.origin !== window.location.origin) return;
        if (sameRoute(next)) return;
        start();
      } catch {
        // ignore invalid URLs
      }
    };

    const originalPushState = history.pushState.bind(history);
    const originalReplaceState = history.replaceState.bind(history);

    history.pushState = function (...args) {
      startIfPathChange(args[2] as string | URL | null | undefined);
      return originalPushState(...args);
    } as typeof history.pushState;

    history.replaceState = function (...args) {
      startIfPathChange(args[2] as string | URL | null | undefined);
      return originalReplaceState(...args);
    } as typeof history.replaceState;

    const onPopState = () => start();

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      history.pushState = originalPushState;
      history.replaceState = originalReplaceState;
    };
  }, []);

  useEffect(() => {
    if (lastRouteRef.current === routeKey) return;
    lastRouteRef.current = routeKey;
    // Route changed: complete the bar after commit.
    queueMicrotask(() => {
      setActive(false);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setVisible(false);
        timerRef.current = null;
      }, 220);
    });
  }, [routeKey]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="route-progress" aria-hidden="true">
      <div
        className={[
          "route-progress-bar",
          visible ? "route-progress-bar-visible" : "",
          active ? "route-progress-bar-active" : "route-progress-bar-done",
        ].join(" ")}
      />
    </div>
  );
}
