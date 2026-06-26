import { getApplications } from "@/actions/applications";
import { getActivityLogs } from "@/actions/activity";
import { ApplicationsClient } from "./ApplicationsClient";

export const metadata = { title: "Applications | Job Tracker" };

export default async function ApplicationsPage() {
  const [applications, logs] = await Promise.all([
    getApplications(),
    getActivityLogs(200),
  ]);

  return <ApplicationsClient initialApplications={applications} activityLogs={logs} />;
}
