import type { Metadata } from "next";
import ResetPasswordClient from "@/components/ResetPasswordClient";

export const metadata: Metadata = {
  title: "পাসওয়ার্ড রিসেট | হিসাব খাতা",
};

export default function ResetPasswordPage() {
  return <ResetPasswordClient />;
}
