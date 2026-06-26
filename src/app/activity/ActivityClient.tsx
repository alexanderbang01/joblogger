"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, X, ExternalLink, MapPin, DollarSign,
  User, ArrowRight, Calendar, TrendingUp, Zap, Activity,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { formatDate, formatRelative, STATUS_CONFIG } from "@/lib/utils";
import { ApplicationStatus } from "@/types";
import Link from "next/link";

interface AppSnapshot {
  id: string;
  company: string;
  jobTitle: string;
  jobLink: string | null;
  location: string | null;
  salaryRange: string | null;
  contactPerson: string | null;
  nextStep: string | null;
  followUpDate: string | null;
  status: ApplicationStatus;
  dateApplied: string;
  notes: string | null;
}

interface Log {
  id: string;
  applicationId: string;
  action: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus | null;
  notes: string | null;
  createdAt: string;
  application: AppSnapshot;
}

interface Props { logs: Log[] }

const ACTION_META: Record<string, { label: string; color: string; icon: string }> = {
  created:        { label: "Application added",   color: "#10b981", icon: "✦" },
  updated:        { label: "Details updated",      color: "#3b82f6", icon: "✎" },
  status_changed: { label: "Status changed",       color: "#f59e0b", icon: "⇄" },
};

function meta(action: string) {
  return ACTION_META[action] ?? { label: action, color: "var(--text-muted)", icon: "·" };
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="mt-0.5 shrink-0" style={{ color: "var(--text-muted)" }}>{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{label}</p>
        <p className="text-sm mt-0.5" style={{ color: "var(--text)" }}>{value}</p>
      </div>
    </div>
  );
}

export function ActivityClient({ logs }: Props) {
  const [selected, setSelected] = useState<Log | null>(null);

  // ── Stats computed from logs ──
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000);
  const monthAgo = new Date(now.getTime() - 30 * 86400000);

  const stats = useMemo(() => {
    const thisWeek = logs.filter((l) => new Date(l.createdAt) >= weekAgo).length;
    const thisMonth = logs.filter((l) => new Date(l.createdAt) >= monthAgo).length;

    const byType: Record<string, number> = {};
    logs.forEach((l) => { byType[l.action] = (byType[l.action] ?? 0) + 1; });

    // Company with most activity
    const byCompany: Record<string, number> = {};
    logs.forEach((l) => { byCompany[l.application.company] = (byCompany[l.application.company] ?? 0) + 1; });
    const topCompany = Object.entries(byCompany).sort((a, b) => b[1] - a[1])[0];

    // Streak: consecutive days with activity (going back from today)
    const daySet = new Set(logs.map((l) => new Date(l.createdAt).toDateString()));
    let streak = 0;
    const check = new Date(now);
    while (daySet.has(check.toDateString())) {
      streak++;
      check.setDate(check.getDate() - 1);
    }

    return { thisWeek, thisMonth, byType, topCompany, streak };
  }, [logs]);

  // Group logs by date for the timeline
  const grouped = useMemo(() => {
    const map: Record<string, Log[]> = {};
    logs.forEach((l) => {
      const key = new Date(l.createdAt).toDateString();
      (map[key] ??= []).push(l);
    });
    return Object.entries(map);
  }, [logs]);

  return (
    <div className="px-6 py-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>Activity</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-sub)" }}>
          A full history of every change to your applications.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">

        {/* ── LEFT: Timeline ── */}
        <div>
          {logs.length === 0 ? (
            <div className="rounded-xl py-20 text-center" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}>
              <Clock className="h-10 w-10 mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
              <p className="text-sm font-medium" style={{ color: "var(--text)" }}>No activity yet</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Start by adding an application</p>
            </div>
          ) : (
            <div className="space-y-6">
              {grouped.map(([dateStr, group]) => {
                const d = new Date(dateStr);
                const isToday = d.toDateString() === now.toDateString();
                const isYesterday = d.toDateString() === new Date(now.getTime() - 86400000).toDateString();
                const label = isToday ? "Today" : isYesterday ? "Yesterday"
                  : d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

                return (
                  <div key={dateStr}>
                    {/* Date label */}
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>{label}</span>
                      <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>{group.length} event{group.length !== 1 ? "s" : ""}</span>
                    </div>

                    {/* Log cards */}
                    <div className="relative">
                      <div className="absolute left-[17px] top-0 bottom-0 w-px" style={{ background: "var(--border)" }} />
                      <div className="space-y-2.5">
                        {group.map((log) => {
                          const m = meta(log.action);
                          const isSel = selected?.id === log.id;
                          return (
                            <motion.div
                              key={log.id}
                              layout
                              className="flex gap-4 relative cursor-pointer"
                              onClick={() => setSelected(isSel ? null : log)}
                            >
                              {/* Timeline dot */}
                              <div className="shrink-0 mt-3 z-10">
                                <div
                                  className="h-[18px] w-[18px] rounded-full border-2 flex items-center justify-center"
                                  style={{
                                    borderColor: isSel ? m.color : "var(--border)",
                                    background: isSel ? m.color : "var(--bg-sub)",
                                  }}
                                >
                                  {isSel && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                                  {!isSel && <div className="h-1.5 w-1.5 rounded-full" style={{ background: m.color }} />}
                                </div>
                              </div>

                              {/* Card */}
                              <div
                                className="flex-1 rounded-xl px-4 py-3.5 transition-all"
                                style={{
                                  background: isSel ? "var(--bg-card)" : "var(--bg-card)",
                                  border: isSel ? `1.5px solid ${m.color}` : "1px solid var(--border)",
                                  boxShadow: isSel ? `0 0 0 3px ${m.color}18` : "var(--shadow)",
                                }}
                                onMouseEnter={(e) => { if (!isSel) e.currentTarget.style.borderColor = "var(--text-muted)"; }}
                                onMouseLeave={(e) => { if (!isSel) e.currentTarget.style.borderColor = "var(--border)"; }}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="text-sm font-bold" style={{ color: "var(--text)" }}>
                                        {log.application.company}
                                      </span>
                                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                                        {log.application.jobTitle}
                                      </span>
                                    </div>
                                    <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                                      <span
                                        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                                        style={{ background: `${m.color}18`, color: m.color }}
                                      >
                                        {m.label}
                                      </span>
                                      {log.fromStatus && (
                                        <>
                                          <StatusBadge status={log.fromStatus} size="sm" />
                                          <ArrowRight className="h-3 w-3 shrink-0" style={{ color: "var(--text-muted)" }} />
                                        </>
                                      )}
                                      {log.toStatus && <StatusBadge status={log.toStatus} size="sm" />}
                                    </div>
                                  </div>
                                  <span className="text-xs shrink-0 mt-0.5" style={{ color: "var(--text-muted)" }}>
                                    {formatRelative(log.createdAt)}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── RIGHT: Detail panel or widgets ── */}
        <div className="flex flex-col gap-4">
          <AnimatePresence mode="wait">
            {selected ? (
              // ── DETAIL PANEL ──
              <motion.div
                key="detail"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.2 }}
                className="rounded-xl overflow-hidden"
                style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-md)" }}
              >
                {/* Panel header */}
                <div className="px-4 py-4 flex items-start justify-between gap-3" style={{ borderBottom: "1px solid var(--border-sub)" }}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0"
                      style={{ background: STATUS_CONFIG[selected.application.status].bg, color: STATUS_CONFIG[selected.application.status].color }}
                    >
                      {selected.application.company[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>
                        {selected.application.company}
                      </p>
                      <p className="text-xs truncate" style={{ color: "var(--text-sub)" }}>
                        {selected.application.jobTitle}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    className="h-7 w-7 flex items-center justify-center rounded-lg shrink-0 transition-colors"
                    style={{ color: "var(--text-muted)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-sub)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Status */}
                <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: "1px solid var(--border-sub)" }}>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>Current status</span>
                  <StatusBadge status={selected.application.status} size="sm" />
                </div>

                {/* This activity */}
                <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--border-sub)" }}>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "var(--text-muted)" }}>This activity</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: `${meta(selected.action).color}18`, color: meta(selected.action).color }}
                    >
                      {meta(selected.action).label}
                    </span>
                    {selected.fromStatus && (
                      <>
                        <StatusBadge status={selected.fromStatus} size="sm" />
                        <ArrowRight className="h-3 w-3" style={{ color: "var(--text-muted)" }} />
                      </>
                    )}
                    {selected.toStatus && <StatusBadge status={selected.toStatus} size="sm" />}
                  </div>
                  <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
                    {new Date(selected.createdAt).toLocaleString("en-US", {
                      weekday: "short", month: "short", day: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </p>
                </div>

                {/* Application details */}
                <div className="px-4 py-4 space-y-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Application details</p>

                  {selected.application.location && (
                    <Detail icon={<MapPin className="h-3.5 w-3.5" />} label="Location" value={selected.application.location} />
                  )}
                  {selected.application.salaryRange && (
                    <Detail icon={<DollarSign className="h-3.5 w-3.5" />} label="Salary" value={selected.application.salaryRange} />
                  )}
                  {selected.application.contactPerson && (
                    <Detail icon={<User className="h-3.5 w-3.5" />} label="Contact" value={selected.application.contactPerson} />
                  )}
                  {selected.application.nextStep && (
                    <Detail icon={<ArrowRight className="h-3.5 w-3.5" />} label="Next Step" value={selected.application.nextStep} />
                  )}
                  {selected.application.followUpDate && (
                    <Detail icon={<Calendar className="h-3.5 w-3.5" />} label="Follow-up" value={formatDate(selected.application.followUpDate)} />
                  )}
                  <Detail
                    icon={<Calendar className="h-3.5 w-3.5" />}
                    label="Date Applied"
                    value={formatDate(selected.application.dateApplied)}
                  />

                  {selected.application.notes && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: "var(--text-muted)" }}>Notes</p>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--text-sub)" }}>{selected.application.notes}</p>
                    </div>
                  )}
                </div>

                {/* Footer link */}
                {selected.application.jobLink && (
                  <div className="px-4 pb-4">
                    <a
                      href={selected.application.jobLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-xs font-semibold transition-colors hover:underline"
                      style={{ color: "var(--accent)" }}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View job posting
                    </a>
                  </div>
                )}
              </motion.div>
            ) : (
              // ── WIDGETS ──
              <motion.div
                key="widgets"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col gap-4"
              >
                {/* Summary stats */}
                <div className="rounded-xl p-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}>
                  <p className="text-sm font-bold mb-3" style={{ color: "var(--text)" }}>Summary</p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: "This week", value: stats.thisWeek, color: "var(--accent)" },
                      { label: "This month", value: stats.thisMonth, color: "#10b981" },
                      { label: "Total events", value: logs.length, color: "var(--text)" },
                      { label: "Day streak", value: stats.streak, color: "#f59e0b" },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="rounded-lg p-3 text-center" style={{ background: "var(--bg-sub)" }}>
                        <p className="text-2xl font-bold" style={{ color }}>{value}</p>
                        <p className="text-[10px] mt-0.5 font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activity breakdown */}
                <div className="rounded-xl p-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}>
                  <p className="text-sm font-bold mb-3" style={{ color: "var(--text)" }}>Breakdown</p>
                  <div className="space-y-2.5">
                    {(["created","status_changed","updated"] as const).map((action) => {
                      const m = meta(action);
                      const count = stats.byType[action] ?? 0;
                      const pct = logs.length ? Math.round((count / logs.length) * 100) : 0;
                      return (
                        <div key={action}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium" style={{ color: "var(--text-sub)" }}>{m.label}</span>
                            <span className="text-xs font-bold" style={{ color: m.color }}>{count}</span>
                          </div>
                          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--bg-sub)" }}>
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${pct}%`, background: m.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Most active */}
                {stats.topCompany && (
                  <div className="rounded-xl p-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow)" }}>
                    <p className="text-sm font-bold mb-3" style={{ color: "var(--text)" }}>Most Active</p>
                    <div className="flex items-center gap-3">
                      <div
                        className="h-10 w-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0"
                        style={{ background: "var(--accent-sub)", color: "var(--accent)" }}
                      >
                        {stats.topCompany[0][0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate" style={{ color: "var(--text)" }}>{stats.topCompany[0]}</p>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{stats.topCompany[1]} activity events</p>
                      </div>
                      <Zap className="h-4 w-4 shrink-0" style={{ color: "#f59e0b" }} />
                    </div>
                  </div>
                )}

                {/* Tip */}
                <div className="rounded-xl p-4" style={{ background: "var(--accent-sub)", border: "1px solid var(--accent)" }}>
                  <div className="flex items-center gap-2 mb-1">
                    <Activity className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                    <p className="text-xs font-bold" style={{ color: "var(--accent)" }}>Tip</p>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-sub)" }}>
                    Click any activity on the left to see full application details and the exact change that was made.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
