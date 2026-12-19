"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";

export default function DashboardView() {
  return <AuthGuard>{(user) => <DashboardShell user={user} />}</AuthGuard>;
}
