"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { JobApplication } from "@/types";

interface Props {
  applications: JobApplication[];
  selectedId: string | null;
  onSelect: (app: JobApplication) => void;
}

export function ApplicationTable({ applications, selectedId, onSelect }: Props) {
  if (applications.length === 0) {
    return (
      <div
        className="rounded-xl py-16 text-center"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
      >
        <p className="text-sm font-medium" style={{ color: "var(--text)" }}>No applications found</p>
        <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>Try adjusting your filters or add a new one.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: "var(--bg-sub)", borderBottom: "1px solid var(--border)" }}>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
                Company
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wide hidden sm:table-cell" style={{ color: "var(--text-muted)" }}>
                Role
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
                Status
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wide hidden md:table-cell" style={{ color: "var(--text-muted)" }}>
                Location
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wide hidden lg:table-cell" style={{ color: "var(--text-muted)" }}>
                Applied
              </th>
              <th className="px-4 py-3 w-8" />
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {applications.map((app, i) => {
                const isSelected = selectedId === app.id;
                return (
                  <motion.tr
                    key={app.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.025 }}
                    onClick={() => onSelect(app)}
                    className="cursor-pointer transition-colors"
                    style={{
                      background: isSelected ? "var(--accent-sub)" : "var(--bg-card)",
                      borderBottom: "1px solid var(--border-sub)",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = "var(--bg-sub)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = isSelected ? "var(--accent-sub)" : "var(--bg-card)";
                    }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                          style={{ background: "var(--bg-sub)", color: "var(--text-sub)" }}
                        >
                          {app.company[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate" style={{ color: "var(--text)" }}>{app.company}</p>
                          <p className="text-xs truncate sm:hidden" style={{ color: "var(--text-sub)" }}>{app.jobTitle}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell" style={{ color: "var(--text-sub)" }}>
                      {app.jobTitle}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-xs hidden md:table-cell" style={{ color: "var(--text-muted)" }}>
                      {app.location ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-xs hidden lg:table-cell" style={{ color: "var(--text-muted)" }}>
                      {formatDate(app.dateApplied)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {app.jobLink && (
                          <a
                            href={app.jobLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            style={{ color: "var(--text-muted)" }}
                            className="hover:text-blue-500 transition-colors"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <ChevronRight className="h-4 w-4" style={{ color: "var(--text-muted)" }} />
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}
