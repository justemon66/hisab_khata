"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser, type User } from "@/lib/auth";

type AuthGuardProps = {
  children: (user: User) => React.ReactNode;
};

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    getUser().then((current) => {
      if (!active) return;
      if (!current) {
        router.replace("/login");
        return;
      }
      setUser(current);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [router]);

  if (!ready || !user) {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center px-4">
        <div className="card-surface w-full max-w-sm px-6 py-8 text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[#3a3d43] border-t-[#00b24b]" />
          <p className="text-sm font-medium text-[#9aa1b1]">Checking your session...</p>
        </div>
      </div>
    );
  }

  return <>{children(user)}</>;
}
