import { getDashboardStats, getApplicationsOverTime, getApplications } from "@/actions/applications";
import { AnalyticsClient } from "./AnalyticsClient";

export const metadata = { title: "Analytics | Job Tracker" };

export default async function AnalyticsPage() {
  const [stats, chartData, allApps] = await Promise.all([
    getDashboardStats(),
    getApplicationsOverTime(),
    getApplications(),
  ]);

  const companyMap: Record<string, number> = {};
  allApps.forEach((a) => {
    companyMap[a.company] = (companyMap[a.company] ?? 0) + 1;
  });
  const topCompanies = Object.entries(companyMap)
    .map(([company, count]) => ({ company, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return <AnalyticsClient stats={stats} chartData={chartData} topCompanies={topCompanies} />;
}
