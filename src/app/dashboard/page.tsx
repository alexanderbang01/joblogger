import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDashboardStats, getApplications, getApplicationsOverTime } from "@/actions/applications";
import { getActivityLogs } from "@/actions/activity";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { ApplicationsLineChart } from "@/components/dashboard/ApplicationsLineChart";
import { StatusDonutChart } from "@/components/dashboard/StatusDonutChart";
import { StatusBadge } from "@/components/ui/Badge";
import { formatDate, formatRelative, getGreeting, STATUS_CONFIG } from "@/lib/utils";
import Link from "next/link";
import { Calendar, Clock, ExternalLink } from "lucide-react";

export const metadata = { title: "Dashboard | Job Tracker" };

const card = {
  background: "var(--bg-card)",
  border: "1px solid var(--border)",
  boxShadow: "var(--shadow)",
};

const divider = { borderColor: "var(--border-sub)" };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const firstName = session?.user?.name?.split(" ")[0] ?? "there";

  const [stats, allApps, chartData, logs] = await Promise.all([
    getDashboardStats(),
    getApplications(),
    getApplicationsOverTime(),
    getActivityLogs(5),
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = allApps
    .filter((a) => a.followUpDate && new Date(a.followUpDate) >= today)
    .sort((a, b) => new Date(a.followUpDate!).getTime() - new Date(b.followUpDate!).getTime())
    .slice(0, 4);

  const recent = allApps.slice(0, 5);

  return (
    <div className="px-6 py-8 max-w-7xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>
            {getGreeting()}, {firstName}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-sub)" }}>
            Stay focused and keep applying. Your next opportunity is closer than you think.
          </p>
        </div>
        <span className="hidden sm:block text-sm mt-1 shrink-0" style={{ color: "var(--text-muted)" }}>
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </span>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 rounded-xl p-5" style={card}>
          <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text)" }}>
            Applications Over Time
          </h2>
          <ApplicationsLineChart data={chartData} />
        </div>

        <div className="lg:col-span-2 rounded-xl p-5" style={card}>
          <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text)" }}>
            Applications by Status
          </h2>
          <StatusDonutChart stats={stats} />
        </div>
      </div>

      {/* Bottom row: Upcoming + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Upcoming */}
        <div className="rounded-xl overflow-hidden" style={card}>
          <div
            className="px-5 py-4 flex items-center justify-between"
            style={{ borderBottom: "1px solid var(--border-sub)" }}
          >
            <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Upcoming</h2>
            <Link
              href="/calendar"
              className="text-xs font-medium transition-colors hover:underline"
              style={{ color: "var(--text-muted)" }}
            >
              View calendar
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <Calendar className="h-8 w-8 mx-auto mb-2" style={{ color: "var(--text-muted)" }} />
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>No upcoming follow-ups</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Set a follow-up date on an application</p>
            </div>
          ) : (
            <div className="divide-y" style={divider}>
              {upcoming.map((app) => (
                <div key={app.id} className="px-5 py-3.5 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>
                      {app.nextStep || app.jobTitle}
                    </p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: "var(--text-sub)" }}>{app.company}</p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-xs font-medium" style={{ color: "var(--text-sub)" }}>
                      {formatDate(app.followUpDate!)}
                    </p>
                    <StatusBadge status={app.status} size="sm" className="mt-1" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity */}
        <div className="rounded-xl overflow-hidden" style={card}>
          <div
            className="px-5 py-4 flex items-center justify-between"
            style={{ borderBottom: "1px solid var(--border-sub)" }}
          >
            <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Activity</h2>
            <Link
              href="/activity"
              className="text-xs font-medium transition-colors hover:underline"
              style={{ color: "var(--text-muted)" }}
            >
              View all
            </Link>
          </div>
          {logs.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <Clock className="h-8 w-8 mx-auto mb-2" style={{ color: "var(--text-muted)" }} />
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>No activity yet</p>
            </div>
          ) : (
            <div className="px-5 py-4 space-y-4">
              {logs.map((log) => {
                const actionText =
                  log.action === "created" ? "Added application" :
                  log.action === "status_changed" ? "Status updated" : "Updated details";
                return (
                  <div key={log.id} className="flex gap-3">
                    <div className="mt-1.5 h-2 w-2 rounded-full shrink-0" style={{ background: "var(--accent)" }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-snug" style={{ color: "var(--text-sub)" }}>
                        <span className="font-semibold" style={{ color: "var(--text)" }}>
                          {log.application.company}
                        </span>{" "}
                        &mdash; {actionText}
                        {log.toStatus && (
                          <> to{" "}
                            <span className="font-medium" style={{ color: "var(--text)" }}>
                              {STATUS_CONFIG[log.toStatus].label}
                            </span>
                          </>
                        )}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {formatRelative(log.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent applications */}
      <div className="rounded-xl overflow-hidden" style={card}>
        <div
          className="px-5 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid var(--border-sub)" }}
        >
          <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Recent Applications</h2>
          <Link
            href="/applications"
            className="text-xs font-medium transition-colors hover:underline"
            style={{ color: "var(--text-muted)" }}
          >
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>No applications yet.</p>
            <Link href="/applications" className="mt-1 inline-block text-sm font-medium" style={{ color: "var(--accent)" }}>
              Add your first one
            </Link>
          </div>
        ) : (
          <div className="divide-y" style={divider}>
            {recent.map((app) => (
              <div
                key={app.id}
                className="hover-row flex items-center justify-between px-5 py-3.5 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ background: "var(--bg-sub)", color: "var(--text-sub)", border: "1px solid var(--border)" }}
                  >
                    {app.company[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>{app.company}</p>
                    <p className="text-xs truncate" style={{ color: "var(--text-sub)" }}>{app.jobTitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-4">
                  <StatusBadge status={app.status} size="sm" />
                  {app.jobLink && (
                    <a href={app.jobLink} target="_blank" rel="noopener noreferrer"
                      className="hidden sm:block transition-colors hover:text-blue-500"
                      style={{ color: "var(--text-muted)" }}>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <span className="hidden md:block text-xs" style={{ color: "var(--text-muted)" }}>
                    {formatDate(app.dateApplied)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
