"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { logout, type User } from "@/lib/auth";
import { getErrorMessage } from "@/lib/api";

type NavItem = { label: string; href?: string; active?: boolean; soon?: boolean; adminOnly?: boolean };

const summaryCards = [
  { label: "Total Balance", value: "৳0", hint: "No balance data yet", accent: "#00b24b" },
  { label: "Total Income", value: "৳0", hint: "No income recorded", accent: "#7ddca2" },
  { label: "Total Expenses", value: "৳0", hint: "No expenses recorded", accent: "#ff8b96" },
  { label: "Total Dues", value: "৳0", hint: "No dues tracked", accent: "#5aa2ff" },
];

export function DashboardShell({
  user,
  active = "dashboard",
  title = "Dashboard",
  subtitle = "A clear snapshot of your ledger. Real entries will appear here in the next step.",
  children,
}: {
  user: User;
  active?: "dashboard" | "users";
  title?: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    if (loggingOut) return;
    setError(null);
    setLoggingOut(true);
    try {
      await logout();
      router.replace("/login");
    } catch (err) {
      setError(getErrorMessage(err, "Could not log out. Please try again."));
    } finally {
      setLoggingOut(false);
    }
  }

  const navItems: NavItem[] = [
    { label: "Dashboard", href: "/dashboard", active: active === "dashboard" },
    { label: "Users", href: "/dashboard/users", active: active === "users", adminOnly: true },
    { label: "Customers", soon: true },
    { label: "Transactions", soon: true },
    { label: "Dues", soon: true },
  ];

  const visibleNav = navItems.filter((item) => !item.adminOnly || user.role === "super_admin");

  return (
    <div className="app-shell min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1400px] flex-col lg:flex-row">
        <aside className="border-b border-[#2d2f33] bg-[rgba(20,20,21,0.92)] px-5 py-5 lg:sticky lg:top-0 lg:min-h-screen lg:w-[260px] lg:border-b-0 lg:border-r lg:px-6 lg:py-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#2f6a48] bg-[rgba(0,178,75,0.12)] text-base font-extrabold text-[#7de3a7]">
              HK
            </div>
            <div>
              <p className="text-base font-extrabold tracking-tight text-[#f0f2f5]">Hisab Khata</p>
              <p className="text-xs text-[#9aa1b1]">Personal ledger</p>
            </div>
          </div>

          <nav className="mt-8 space-y-2" aria-label="Main navigation">
            {visibleNav.map((item) => {
              const className = [
                "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                item.active
                  ? "bg-[rgba(0,178,75,0.14)] text-[#eaf7ef] ring-1 ring-[rgba(0,178,75,0.28)]"
                  : "text-[#8f97a5]",
                item.href && !item.active ? "hover:bg-[#1f2126] hover:text-[#e4e7ec]" : "",
              ].join(" ");

              const content = (
                <>
                  <span>{item.label}</span>
                  {item.soon ? <span className="text-[11px] font-medium text-[#666c78]">Soon</span> : null}
                </>
              );

              return item.href ? (
                <Link key={item.label} href={item.href} className={className}>
                  {content}
                </Link>
              ) : (
                <div key={item.label} className={className}>
                  {content}
                </div>
              );
            })}
          </nav>

          <div className="mt-8 rounded-2xl border border-[#2d2f33] bg-[#1b1d21] p-4">
            <p className="text-xs font-semibold tracking-wide text-[#8f97a5] uppercase">Workspace</p>
            <p className="mt-2 text-sm leading-6 text-[#c9ced8]">Track income, expenses, balances, and dues in one place.</p>
          </div>
        </aside>

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          <header className="flex flex-col gap-4 border-b border-[#2d2f33] pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#8fd8ad]">{active === "users" ? "Administration" : "Overview"}</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#f0f2f5]">{title}</h1>
              <p className="mt-2 text-sm leading-6 text-[#9aa1b1]">{subtitle}</p>
            </div>
            <div className="flex items-center gap-3 self-start">
              <div className="text-right">
                <p className="text-sm font-semibold text-[#f0f2f5]">{user.name}</p>
                <p className="text-xs text-[#9aa1b1]">{user.email}</p>
              </div>
              <button
                type="button"
                className="btn-secondary min-w-[96px]"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-busy={loggingOut}
              >
                {loggingOut ? "Logging out..." : "Log out"}
              </button>
            </div>
          </header>

          {error ? <p className="field-error mt-4">{error}</p> : null}

          {children ? (
            <div className="mt-6">{children}</div>
          ) : (
            <>
              <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Summary cards">
                {summaryCards.map((card) => (
                  <div key={card.label} className="card-surface p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[#cfd5df]">{card.label}</p>
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: card.accent }} />
                    </div>
                    <p className="mt-5 text-3xl font-extrabold tracking-tight text-[#f0f2f5]">{card.value}</p>
                    <p className="mt-2 text-sm text-[#8f97a5]">{card.hint}</p>
                  </div>
                ))}
              </section>

              <section className="mt-6 grid gap-4 xl:grid-cols-[1.7fr_1fr]">
                <div className="card-surface overflow-hidden">
                  <div className="flex items-center justify-between gap-4 border-b border-[#2d2f33] px-5 py-4 sm:px-6">
                    <div>
                      <h2 className="text-lg font-bold text-[#f0f2f5]">Recent entries</h2>
                      <p className="mt-1 text-sm text-[#9aa1b1]">Latest income and expense activity.</p>
                    </div>
                    <span className="rounded-full bg-[#1f2126] px-3 py-1 text-xs font-semibold text-[#9aa1b1]">0 entries</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="bg-[#25272c] text-[#9aa1b1]">
                        <tr>
                          <th className="px-5 py-3 font-semibold sm:px-6">Date</th>
                          <th className="px-5 py-3 font-semibold sm:px-6">Type</th>
                          <th className="px-5 py-3 font-semibold sm:px-6">Details</th>
                          <th className="px-5 py-3 font-semibold sm:px-6">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td colSpan={4} className="px-5 py-14 text-center sm:px-6">
                            <p className="text-base font-semibold text-[#e4e7ec]">No entries yet</p>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#9aa1b1]">
                              When you add customers and transactions, your recent activity will show up here.
                            </p>
                            <button type="button" className="btn-primary mt-5" disabled>
                              Add entry (coming soon)
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="card-surface p-5 sm:p-6">
                  <p className="text-sm font-semibold text-[#8fd8ad]">Next step</p>
                  <h2 className="mt-2 text-lg font-bold text-[#f0f2f5]">Set up your ledger</h2>
                  <p className="mt-2 text-sm leading-6 text-[#9aa1b1]">
                    This dashboard is ready for real data. Next, add customers and income/expense entries to see live totals.
                  </p>
                  <div className="mt-5 space-y-3">
                    {[
                      "Add customers and contact details",
                      "Record income and expense entries",
                      "Track dues and balances automatically",
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-3 rounded-xl bg-[#25272c] px-4 py-3">
                        <span className="mt-1 h-2 w-2 rounded-full bg-[#0075ff]" />
                        <p className="text-sm text-[#d5d9e1]">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
