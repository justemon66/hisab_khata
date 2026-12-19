import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { PageTitleSync } from "@/components/PageTitleSync";
import { RouteProgress } from "@/components/RouteProgress";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  description: "Personal and business ledger dashboard for tracking income, expenses, balances, and dues.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full antialiased">
        <PageTitleSync />
        <Suspense fallback={null}>
          <RouteProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
