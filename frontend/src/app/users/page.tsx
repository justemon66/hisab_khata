import type { Metadata } from "next";
import UsersView from "@/components/UsersView";

export const metadata: Metadata = {
  title: "Users | Hisab Khata",
};

export default function UsersPage() {
  return <UsersView />;
}
