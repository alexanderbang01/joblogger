import { getActivityLogs } from "@/actions/activity";
import { ActivityClient } from "./ActivityClient";

export const metadata = { title: "Activity | Job Tracker" };

export default async function ActivityPage() {
  const logs = await getActivityLogs(200);

  const serialized = logs.map((l) => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
    application: {
      ...l.application,
      followUpDate: l.application.followUpDate?.toISOString() ?? null,
      dateApplied: l.application.dateApplied.toISOString(),
    },
  }));

  return <ActivityClient logs={serialized} />;
}
