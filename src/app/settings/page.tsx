import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getProfileData } from "@/actions/settings";
import { SettingsClient } from "./SettingsClient";

export const metadata = { title: "Settings | Job Tracker" };

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { user, appCount } = await getProfileData();
  if (!user) redirect("/login");

  return (
    <SettingsClient
      user={{
        name: user.name ?? "",
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      }}
      appCount={appCount}
    />
  );
}
