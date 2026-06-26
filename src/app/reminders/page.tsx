import { getApplications } from "@/actions/applications";
import { StatusBadge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { Bell } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Reminders | Job Tracker" };

export default async function RemindersPage() {
  const apps = await getApplications();
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const threeDays = new Date(now.getTime() + 3 * 86400000);

  const due = apps
    .filter((a) => a.followUpDate && new Date(a.followUpDate) <= threeDays)
    .sort((a, b) => new Date(a.followUpDate!).getTime() - new Date(b.followUpDate!).getTime());

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold" style={{ color: "var(--text)" }}>Reminders</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-sub)" }}>
          Follow-ups due in the next 3 days.
        </p>
      </div>

      {due.length === 0 ? (
        <div className="rounded-xl py-20 text-center" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <Bell className="h-10 w-10 mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
          <p className="text-sm font-medium" style={{ color: "var(--text)" }}>No reminders due soon</p>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            Applications with follow-up dates in the next 3 days will appear here.
          </p>
          <Link href="/applications" className="mt-3 inline-block text-sm font-medium" style={{ color: "var(--accent)" }}>
            Go to Applications
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {due.map((app) => {
            const fd = new Date(app.followUpDate!);
            const isToday = fd.toDateString() === new Date().toDateString();
            const isPast = fd < now;
            return (
              <div
                key={app.id}
                className="flex items-center justify-between px-5 py-4 rounded-xl"
                style={{
                  background: "var(--bg-card)",
                  border: `1px solid ${isPast ? "#ef4444" : isToday ? "#f59e0b" : "var(--border)"}`,
                }}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className="h-9 w-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0"
                    style={{ background: "var(--bg-sub)", color: "var(--text-sub)" }}
                  >
                    {app.company[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>
                      {app.nextStep || app.jobTitle}
                    </p>
                    <p className="text-xs" style={{ color: "var(--text-sub)" }}>{app.company}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-4">
                  <StatusBadge status={app.status} size="sm" />
                  <span
                    className="text-xs font-medium"
                    style={{ color: isPast ? "#ef4444" : isToday ? "#f59e0b" : "var(--text-muted)" }}
                  >
                    {isPast ? "Overdue" : isToday ? "Today" : formatDate(app.followUpDate!)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
