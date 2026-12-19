import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "সাইন ইন | হিসাব খাতা",
};

export default function LoginPage() {
  return <LoginForm />;
}
