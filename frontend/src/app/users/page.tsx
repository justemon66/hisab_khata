import type { Metadata } from "next";
import UsersView from "@/components/UsersView";

export const metadata: Metadata = {
  title: "ব্যবহারকারী | হিসাব খাতা",
};

export default function UsersPage() {
  return <UsersView />;
}
