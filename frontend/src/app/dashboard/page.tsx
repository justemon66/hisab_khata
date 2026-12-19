import type { Metadata } from "next";
import DashboardView from "@/components/DashboardView";

export const metadata: Metadata = {
  // Dashboard tab shows only the project name (skips the parent template).
  title: { absolute: "হিসাব খাতা" },
};

export default function DashboardPage() {
  return <DashboardView />;
}
