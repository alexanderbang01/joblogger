import { getApplications } from "@/actions/applications";
import { getCalendarEvents } from "@/actions/calendar";
import { CalendarClient } from "./CalendarClient";

export const metadata = { title: "Calendar | Job Tracker" };

export default async function CalendarPage() {
  const [apps, events] = await Promise.all([getApplications(), getCalendarEvents()]);

  const serializedApps = apps.map((a) => ({
    ...a,
    followUpDate: a.followUpDate?.toISOString() ?? null,
    dateApplied: a.dateApplied.toISOString(),
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
  }));

  const serializedEvents = events.map((e) => ({
    ...e,
    date: e.date.toISOString(),
    createdAt: e.createdAt.toISOString(),
  }));

  return <CalendarClient applications={serializedApps} calendarEvents={serializedEvents} />;
}
