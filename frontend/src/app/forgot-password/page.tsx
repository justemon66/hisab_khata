import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "পাসওয়ার্ড ভুলে গেছেন | হিসাব খাতা",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
