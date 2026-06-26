"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus, Trash2, CalendarDays, MapPin, User, X } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { STATUS_CONFIG } from "@/lib/utils";
import { JobApplication, EventType } from "@/types";
import { createCalendarEvent, deleteCalendarEvent } from "@/actions/calendar";
import { toast } from "sonner";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS_SHORT = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const EVENT_CONFIG: Record<EventType, { label: string; color: string; bg: string }> = {
  INTERVIEW:  { label: "Interview",  color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  FOLLOW_UP:  { label: "Follow-up",  color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  DEADLINE:   { label: "Deadline",   color: "#ef4444", bg: "rgba(239,68,68,0.15)"  },
  REMINDER:   { label: "Reminder",   color: "#a1a1aa", bg: "rgba(161,161,170,0.15)" },
  OTHER:      { label: "Other",      color: "#8b5cf6", bg: "rgba(139,92,246,0.15)" },
};

// Serialized shapes for client props
interface SerializedApp extends Omit<JobApplication, "followUpDate"|"dateApplied"|"createdAt"|"updatedAt"> {
  followUpDate: string | null;
  dateApplied: string;
  createdAt: string;
  updatedAt: string;
}

interface SerializedEvent {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  date: string;
  allDay: boolean;
  type: EventType;
  applicationId: string | null;
  createdAt: string;
  application: { company: string; jobTitle: string } | null;
}

interface Props {
  applications: SerializedApp[];
  calendarEvents: SerializedEvent[];
}

function dateKey(d: Date | string) {
  const dt = new Date(d);
  return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
}

export function CalendarClient({ applications, calendarEvents }: Props) {
  const router = useRouter();
  const today = new Date();

  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalDate, setModalDate] = useState("");
  const [modalAllDay, setModalAllDay] = useState(true);

  // Build event maps
  const appEventMap = useMemo(() => {
    const map: Record<string, SerializedApp[]> = {};
    applications.filter((a) => a.followUpDate).forEach((a) => {
      (map[dateKey(a.followUpDate!)] ??= []).push(a);
    });
    return map;
  }, [applications]);

  const calEventMap = useMemo(() => {
    const map: Record<string, SerializedEvent[]> = {};
    calendarEvents.forEach((e) => {
      (map[dateKey(e.date)] ??= []).push(e);
    });
    return map;
  }, [calendarEvents]);

  // Grid
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  type Cell = { day: number; kind: "prev" | "cur" | "next" };
  const cells: Cell[] = [];
  for (let i = 0; i < firstDow; i++) cells.push({ day: daysInPrev - firstDow + 1 + i, kind: "prev" });
  for (let i = 1; i <= daysInMonth; i++) cells.push({ day: i, kind: "cur" });
  const fill = 42 - cells.length;
  for (let i = 1; i <= fill; i++) cells.push({ day: i, kind: "next" });

  function prevMonth() { if (month === 0) { setMonth(11); setYear((y) => y - 1); } else setMonth((m) => m - 1); setSelectedDay(null); }
  function nextMonth() { if (month === 11) { setMonth(0); setYear((y) => y + 1); } else setMonth((m) => m + 1); setSelectedDay(null); }
  function goToday() { setMonth(today.getMonth()); setYear(today.getFullYear()); setSelectedDay(today.getDate()); }
  function isToday(day: number) { return day === today.getDate() && month === today.getMonth() && year === today.getFullYear(); }

  function getCellKey(day: number) { return `${year}-${month}-${day}`; }
  function getCellApps(day: number) { return appEventMap[getCellKey(day)] ?? []; }
  function getCellEvents(day: number) { return calEventMap[getCellKey(day)] ?? []; }

  // Selected day
  const selApps = selectedDay !== null ? getCellApps(selectedDay) : [];
  const selEvents = selectedDay !== null ? getCellEvents(selectedDay) : [];
  const selDate = selectedDay !== null ? new Date(year, month, selectedDay) : null;

  // Month stats
  const monthApps = applications.filter((a) => {
    if (!a.followUpDate) return false;
    const d = new Date(a.followUpDate);
    return d.getMonth() === month && d.getFullYear() === year;
  });
  const monthCal = calendarEvents.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  // Next 7 days
  const next7end = new Date(today); next7end.setDate(today.getDate() + 7);
  const upcoming7 = [
    ...applications
      .filter((a) => a.followUpDate && new Date(a.followUpDate) >= today && new Date(a.followUpDate) <= next7end)
      .map((a) => ({ date: a.followUpDate!, label: a.company, sub: a.nextStep ?? a.jobTitle, status: a.status, type: null as EventType | null, id: a.id })),
    ...calendarEvents
      .filter((e) => new Date(e.date) >= today && new Date(e.date) <= next7end)
      .map((e) => ({ date: e.date, label: e.title, sub: e.application?.company ?? "", status: null, type: e.type, id: e.id })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Add event
  function openModal(day?: number) {
    const d = day !== null && day !== undefined
      ? new Date(year, month, day)
      : new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    setModalDate(dateStr);
    setModalAllDay(true);
    setShowModal(true);
  }

  async function handleAddEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const data = new FormData(e.currentTarget);
    const allDay = (data.get("allDay") as string) === "true";
    const dateVal = data.get("date") as string;
    const timeVal = data.get("time") as string;
    const fullDate = allDay ? `${dateVal}T00:00` : `${dateVal}T${timeVal || "09:00"}`;

    const result = await createCalendarEvent({
      title: data.get("title") as string,
      date: fullDate,
      allDay,
      type: data.get("type") as EventType,
      description: data.get("description") as string,
      applicationId: data.get("applicationId") as string || undefined,
    });

    setSubmitting(false);
    if (result.success) {
      toast.success("Event added");
      setShowModal(false);
      router.refresh();
    } else {
      toast.error("Failed to add event");
    }
  }

  async function handleDelete(id: string) {
    const result = await deleteCalendarEvent(id);
    if (result.success) {
      toast.success("Event deleted");
      router.refresh();
    } else {
      toast.error("Failed to delete");
    }
  }

  return (
    <div className="px-6 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>Calendar</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-sub)" }}>
            Interviews, follow-ups, and deadlines at a glance.
          </p>
        </div>
        <Button onClick={() => openModal(selectedDay ?? undefined)} size="sm">
          <Plus className="h-3.5 w-3.5" />
          Add Event
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5">

        {/* ── CALENDAR GRID ── */}
        <div className="rounded-xl overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}>

          {/* Nav */}
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid var(--border-sub)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text)" }}>{MONTHS[month]} {year}</h2>
            <div className="flex items-center gap-1">
              <button onClick={prevMonth} className="h-8 w-8 flex items-center justify-center rounded-lg transition-colors" style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-sub)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}><ChevronLeft className="h-4 w-4" /></button>
              <button onClick={goToday} className="h-8 px-3 rounded-lg text-xs font-semibold transition-colors" style={{ background: "var(--bg-sub)", color: "var(--text-sub)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-sub)")}>Today</button>
              <button onClick={nextMonth} className="h-8 w-8 flex items-center justify-center rounded-lg transition-colors" style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-sub)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 px-3 pt-3 pb-1">
            {DAYS_SHORT.map((d) => (
              <div key={d} className="text-center text-[11px] font-bold uppercase tracking-widest pb-2" style={{ color: "var(--text-muted)" }}>{d}</div>
            ))}
          </div>

          {/* Cells */}
          <div className="grid grid-cols-7 px-3 pb-3 gap-1">
            {cells.map((cell, i) => {
              const isCur = cell.kind === "cur";
              const tod = isCur && isToday(cell.day);
              const sel = isCur && selectedDay === cell.day;
              const apps = isCur ? getCellApps(cell.day) : [];
              const evts = isCur ? getCellEvents(cell.day) : [];
              const appDots = apps.slice(0, 2).map((a) => STATUS_CONFIG[a.status].dot);
              const evtDots = evts.slice(0, 2).map((e) => EVENT_CONFIG[e.type].color);
              const allDots = [...appDots, ...evtDots].slice(0, 3);

              return (
                <button
                  key={i}
                  disabled={!isCur}
                  onClick={() => { if (isCur) setSelectedDay(sel ? null : cell.day); }}
                  className="relative flex flex-col items-center pt-2 pb-2 rounded-xl transition-all"
                  style={{
                    minHeight: 60,
                    opacity: isCur ? 1 : 0.18,
                    cursor: isCur ? "pointer" : "default",
                    background: sel ? "var(--accent)" : tod ? "var(--accent-sub)" : "transparent",
                    border: tod && !sel ? "1.5px solid var(--accent)" : "1.5px solid transparent",
                  }}
                  onMouseEnter={(e) => { if (isCur && !sel) e.currentTarget.style.background = "var(--bg-sub)"; }}
                  onMouseLeave={(e) => { if (isCur && !sel) e.currentTarget.style.background = tod ? "var(--accent-sub)" : "transparent"; }}
                >
                  <span className="text-sm font-semibold leading-none" style={{ color: sel ? "#fff" : tod ? "var(--accent)" : "var(--text)" }}>
                    {cell.day}
                  </span>
                  {allDots.length > 0 && (
                    <div className="flex gap-0.5 mt-2">
                      {allDots.map((color, j) => (
                        <span key={j} className="h-1.5 w-1.5 rounded-full" style={{ background: sel ? "rgba(255,255,255,0.8)" : color }} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="px-5 py-3 flex flex-wrap gap-x-4 gap-y-1" style={{ borderTop: "1px solid var(--border-sub)" }}>
            <p className="text-[10px] font-semibold uppercase tracking-wider w-full mb-1" style={{ color: "var(--text-muted)" }}>Applications</p>
            {(["APPLIED","INTERVIEW","OFFER"] as const).map((s) => (
              <div key={s} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: STATUS_CONFIG[s].dot }} />
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{STATUS_CONFIG[s].label}</span>
              </div>
            ))}
            <p className="text-[10px] font-semibold uppercase tracking-wider w-full mt-1 mb-1" style={{ color: "var(--text-muted)" }}>Calendar Events</p>
            {(Object.keys(EVENT_CONFIG) as EventType[]).map((t) => (
              <div key={t} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: EVENT_CONFIG[t].color }} />
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{EVENT_CONFIG[t].label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT WIDGETS ── */}
        <div className="flex flex-col gap-4">

          {/* Selected day */}
          <div className="rounded-xl overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}>
            <div className="px-4 py-3.5 flex items-center justify-between" style={{ borderBottom: "1px solid var(--border-sub)" }}>
              <h3 className="text-sm font-bold" style={{ color: "var(--text)" }}>
                {selDate ? selDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "Select a day"}
              </h3>
              {selectedDay !== null && (
                <button
                  onClick={() => openModal(selectedDay)}
                  className="h-6 w-6 flex items-center justify-center rounded-md transition-colors"
                  style={{ color: "var(--text-muted)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-sub)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  title="Add event on this day"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {selectedDay === null ? (
              <div className="px-4 py-8 flex flex-col items-center gap-2">
                <CalendarDays className="h-7 w-7" style={{ color: "var(--text-muted)" }} />
                <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>Click any day to see its events</p>
              </div>
            ) : selApps.length === 0 && selEvents.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm" style={{ color: "var(--text-sub)" }}>Nothing scheduled</p>
                <button
                  className="mt-2 text-xs font-medium transition-colors"
                  style={{ color: "var(--accent)" }}
                  onClick={() => openModal(selectedDay)}
                >
                  + Add an event
                </button>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border-sub)" }}>
                {/* App follow-ups */}
                {selApps.map((app) => (
                  <div key={app.id} className="px-4 py-3.5">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>{app.company}</p>
                        <p className="text-xs truncate" style={{ color: "var(--text-sub)" }}>{app.nextStep ?? app.jobTitle}</p>
                      </div>
                      <StatusBadge status={app.status} size="sm" />
                    </div>
                    {app.contactPerson && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <User className="h-3 w-3 shrink-0" style={{ color: "var(--text-muted)" }} />
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>{app.contactPerson}</span>
                      </div>
                    )}
                    {app.location && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <MapPin className="h-3 w-3 shrink-0" style={{ color: "var(--text-muted)" }} />
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>{app.location}</span>
                      </div>
                    )}
                  </div>
                ))}
                {/* Calendar events */}
                {selEvents.map((ev) => (
                  <div key={ev.id} className="px-4 py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <span className="mt-1 h-2 w-2 rounded-full shrink-0" style={{ background: EVENT_CONFIG[ev.type].color }} />
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>{ev.title}</p>
                          {!ev.allDay && (
                            <p className="text-xs" style={{ color: "var(--text-sub)" }}>
                              {new Date(ev.date).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          )}
                          {ev.description && (
                            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{ev.description}</p>
                          )}
                          {ev.application && (
                            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>↳ {ev.application.company}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: EVENT_CONFIG[ev.type].bg, color: EVENT_CONFIG[ev.type].color }}>
                          {EVENT_CONFIG[ev.type].label}
                        </span>
                        <button
                          onClick={() => handleDelete(ev.id)}
                          className="h-6 w-6 flex items-center justify-center rounded transition-colors"
                          style={{ color: "var(--text-muted)" }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.background = "rgba(239,68,68,0.1)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.background = "transparent"; }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Month overview */}
          <div className="rounded-xl p-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}>
            <h3 className="text-sm font-bold mb-3" style={{ color: "var(--text)" }}>{MONTHS[month]} Overview</h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Events", value: monthApps.length + monthCal.length, color: "var(--text)" },
                { label: "Interviews", value: monthApps.filter((a) => a.status === "INTERVIEW").length + monthCal.filter((e) => e.type === "INTERVIEW").length, color: "#f59e0b" },
                { label: "Deadlines", value: monthCal.filter((e) => e.type === "DEADLINE").length, color: "#ef4444" },
              ].map(({ label, value, color }) => (
                <div key={label} className="rounded-lg py-3 text-center" style={{ background: "var(--bg-sub)" }}>
                  <p className="text-xl font-bold" style={{ color }}>{value}</p>
                  <p className="text-[10px] mt-0.5 font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Next 7 days */}
          <div className="rounded-xl overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}>
            <div className="px-4 py-3.5" style={{ borderBottom: "1px solid var(--border-sub)" }}>
              <h3 className="text-sm font-bold" style={{ color: "var(--text)" }}>Next 7 Days</h3>
            </div>
            {upcoming7.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Nothing coming up!</p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border-sub)" }}>
                {upcoming7.map((item, i) => {
                  const d = new Date(item.date);
                  const isT = d.toDateString() === today.toDateString();
                  const dotColor = item.type ? EVENT_CONFIG[item.type].color : (item.status ? STATUS_CONFIG[item.status].dot : "var(--text-muted)");
                  return (
                    <div key={`${item.id}-${i}`} className="flex items-center gap-3 px-4 py-3">
                      <div className="h-10 w-10 rounded-lg flex flex-col items-center justify-center shrink-0" style={{ background: isT ? "var(--accent)" : "var(--bg-sub)" }}>
                        <span className="text-[9px] font-bold uppercase leading-none" style={{ color: isT ? "rgba(255,255,255,0.7)" : "var(--text-muted)" }}>
                          {d.toLocaleDateString("en-US", { month: "short" })}
                        </span>
                        <span className="text-base font-bold leading-tight" style={{ color: isT ? "#fff" : "var(--text)" }}>
                          {d.getDate()}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: dotColor }} />
                          <p className="text-xs font-bold truncate" style={{ color: "var(--text)" }}>{item.label}</p>
                        </div>
                        {item.sub && <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-sub)" }}>{item.sub}</p>}
                      </div>
                      {item.status && <StatusBadge status={item.status} size="sm" />}
                      {item.type && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0" style={{ background: EVENT_CONFIG[item.type].bg, color: EVENT_CONFIG[item.type].color }}>
                          {EVENT_CONFIG[item.type].label}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── ADD EVENT MODAL ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }} onClick={() => setShowModal(false)}>
          <div
            className="w-full max-w-md rounded-2xl p-6 shadow-2xl"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold" style={{ color: "var(--text)" }}>Add Event</h2>
              <button
                onClick={() => setShowModal(false)}
                className="h-8 w-8 flex items-center justify-center rounded-lg transition-colors"
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-sub)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddEvent} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-sub)" }}>Title *</label>
                <input
                  name="title"
                  required
                  placeholder="e.g. Technical interview at Stripe"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-all"
                  style={{ background: "var(--bg-sub)", border: "1px solid var(--border)", color: "var(--text)" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-sub)" }}>Type</label>
                <select
                  name="type"
                  defaultValue="REMINDER"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                  style={{ background: "var(--bg-sub)", border: "1px solid var(--border)", color: "var(--text)" }}
                >
                  {(Object.keys(EVENT_CONFIG) as EventType[]).map((t) => (
                    <option key={t} value={t}>{EVENT_CONFIG[t].label}</option>
                  ))}
                </select>
              </div>

              {/* Date + All day toggle */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-sub)" }}>Date *</label>
                  <input
                    name="date"
                    type="date"
                    required
                    value={modalDate}
                    onChange={(e) => setModalDate(e.target.value)}
                    className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                    style={{ background: "var(--bg-sub)", border: "1px solid var(--border)", color: "var(--text)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-sub)" }}>Time</label>
                  <input
                    name="time"
                    type="time"
                    disabled={modalAllDay}
                    className="w-full rounded-lg px-3 py-2 text-sm outline-none disabled:opacity-40"
                    style={{ background: "var(--bg-sub)", border: "1px solid var(--border)", color: "var(--text)" }}
                  />
                </div>
              </div>

              {/* All-day toggle */}
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  name="allDay"
                  type="checkbox"
                  checked={modalAllDay}
                  onChange={(e) => setModalAllDay(e.target.checked)}
                  value="true"
                  className="h-4 w-4 rounded accent-blue-500"
                />
                <span className="text-sm" style={{ color: "var(--text-sub)" }}>All day</span>
              </label>

              {/* Link to application */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-sub)" }}>Link to application (optional)</label>
                <select
                  name="applicationId"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                  style={{ background: "var(--bg-sub)", border: "1px solid var(--border)", color: "var(--text)" }}
                >
                  <option value="">None</option>
                  {applications.map((a) => (
                    <option key={a.id} value={a.id}>{a.company} — {a.jobTitle}</option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-sub)" }}>Description</label>
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Optional notes…"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none resize-none"
                  style={{ background: "var(--bg-sub)", border: "1px solid var(--border)", color: "var(--text)" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" loading={submitting}>Add Event</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
