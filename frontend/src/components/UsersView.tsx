"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";
import { UserManagement } from "@/components/UserManagement";

export default function UsersView() {
  return (
    <AuthGuard>
      {(user) =>
        user.role === "super_admin" ? (
          <DashboardShell
            user={user}
            active="users"
            title="ব্যবহারকারী"
            subtitle="আপনার হিসাব খাতা ওয়ার্কস্পেসের ব্যবহারকারী তৈরি, সম্পাদনা ও অ্যাক্সেস পরিচালনা করুন।"
          >
            <UserManagement currentUser={user} />
          </DashboardShell>
        ) : (
          <DashboardShell
            user={user}
            active="dashboard"
            title="ড্যাশবোর্ড"
            subtitle="ব্যবহারকারী পরিচালনার অনুমতি আপনার নেই।"
          >
            <div className="card-surface p-6">
              <p className="text-base font-semibold text-[#f0f2f5]">অ্যাক্সেস নেই</p>
              <p className="mt-2 text-sm text-[#9aa1b1]">শুধুমাত্র সুপার অ্যাডমিন ব্যবহারকারী পরিচালনা করতে পারেন।</p>
            </div>
          </DashboardShell>
        )
      }
    </AuthGuard>
  );
}
