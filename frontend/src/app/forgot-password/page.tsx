import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password | Hisab Khata",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
