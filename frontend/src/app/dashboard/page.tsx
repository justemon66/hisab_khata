"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";

export default function DashboardPage() {
  return <AuthGuard>{(user) => <DashboardShell user={user} />}</AuthGuard>;
}
