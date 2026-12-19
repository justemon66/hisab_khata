import type { Metadata } from "next";
import ResetPasswordClient from "@/components/ResetPasswordClient";

export const metadata: Metadata = {
  title: "Reset password | Hisab Khata",
};

export default function ResetPasswordPage() {
  return <ResetPasswordClient />;
}
