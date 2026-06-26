import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { RegisterPageClient } from "./RegisterPageClient";

export const metadata = { title: "Create Account | Job Tracker" };

export default async function RegisterPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");
  return <RegisterPageClient />;
}
