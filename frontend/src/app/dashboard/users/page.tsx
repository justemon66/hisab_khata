"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";
import { UserManagement } from "@/components/UserManagement";

export default function UsersPage() {
  return (
    <AuthGuard>
      {(user) =>
        user.role === "super_admin" ? (
          <DashboardShell
            user={user}
            active="users"
            title="Users"
            subtitle="Create, edit, and manage access for your Hisab Khata workspace."
          >
            <UserManagement currentUser={user} />
          </DashboardShell>
        ) : (
          <DashboardShell
            user={user}
            active="dashboard"
            title="Dashboard"
            subtitle="You do not have permission to manage users."
          >
            <div className="card-surface p-6">
              <p className="text-base font-semibold text-[#f0f2f5]">Access denied</p>
              <p className="mt-2 text-sm text-[#9aa1b1]">Only a super admin can manage users.</p>
            </div>
          </DashboardShell>
        )
      }
    </AuthGuard>
  );
}
