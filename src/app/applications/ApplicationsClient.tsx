"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Download, Search, LayoutList, Columns } from "lucide-react";
import { ApplicationTable } from "@/components/applications/ApplicationTable";
import { KanbanBoard } from "@/components/applications/KanbanBoard";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { ApplicationDetail } from "@/components/applications/ApplicationDetail";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { JobApplication, ActivityLog, ApplicationStatus } from "@/types";
import { ALL_STATUSES, STATUS_CONFIG, cn } from "@/lib/utils";

interface Props {
  initialApplications: JobApplication[];
  activityLogs: ActivityLog[];
}

type View = "table" | "kanban";

export function ApplicationsClient({ initialApplications, activityLogs }: Props) {
  const [view, setView] = useState<View>("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "ALL">("ALL");
  const [showForm, setShowForm] = useState(false);
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const applications = initialApplications;

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !search ||
        app.company.toLowerCase().includes(q) ||
        app.jobTitle.toLowerCase().includes(q) ||
        (app.location?.toLowerCase().includes(q) ?? false);
      const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  function handleFormSuccess() {
    setShowForm(false);
    window.location.reload();
  }

  function handleDeleted() {
    setSelectedApp(null);
    window.location.reload();
  }

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div
        className="px-6 py-5"
        style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-card)" }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <h1 className="text-lg font-semibold" style={{ color: "var(--text)" }}>Applications</h1>
            <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
              {applications.length} total
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => (window.location.href = "/api/export")}>
              <Download className="h-3.5 w-3.5" />
              Export
            </Button>
            <Button size="sm" onClick={() => setShowForm(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add Application
            </Button>
          </div>
        </div>

        {/* Filters row */}
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
            <input
              type="text"
              placeholder="Search applications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-lg pl-9 pr-3 text-sm transition-colors focus:outline-none"
              style={{
                background: "var(--bg-sub)",
                border: "1px solid var(--border)",
                color: "var(--text)",
              }}
            />
          </div>

          {/* Status filters */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {(["ALL", ...ALL_STATUSES] as const).map((s) => {
              const isActive = statusFilter === s;
              const label = s === "ALL" ? "All" : STATUS_CONFIG[s].label;
              return (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className="h-9 px-3 rounded-lg text-xs font-medium border transition-all"
                  style={{
                    background: isActive ? "var(--text)" : "var(--bg-card)",
                    color: isActive ? "var(--bg)" : "var(--text-sub)",
                    borderColor: isActive ? "var(--text)" : "var(--border)",
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* View toggle */}
          <div
            className="flex items-center rounded-lg overflow-hidden ml-auto shrink-0"
            style={{ border: "1px solid var(--border)" }}
          >
            {(["table", "kanban"] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className="h-9 px-3 transition-colors"
                style={{
                  background: view === v ? "var(--bg-sub)" : "var(--bg-card)",
                  color: view === v ? "var(--text)" : "var(--text-muted)",
                  borderRight: v === "table" ? "1px solid var(--border)" : "none",
                }}
              >
                {v === "table" ? <LayoutList className="h-4 w-4" /> : <Columns className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main content with optional side panel */}
      <div className="flex flex-1 overflow-hidden">
        {/* Application list */}
        <div className={`flex-1 overflow-y-auto p-6 transition-all ${selectedApp ? "lg:pr-0" : ""}`}>
          <AnimatePresence mode="wait">
            {view === "table" ? (
              <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                <ApplicationTable
                  applications={filtered}
                  selectedId={selectedApp?.id ?? null}
                  onSelect={(app) => setSelectedApp((prev) => prev?.id === app.id ? null : app)}
                />
              </motion.div>
            ) : (
              <motion.div key="kanban" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                <KanbanBoard
                  applications={filtered}
                  onSelect={(app) => setSelectedApp((prev) => prev?.id === app.id ? null : app)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Detail panel */}
        <ApplicationDetail
          application={selectedApp}
          logs={activityLogs}
          onClose={() => setSelectedApp(null)}
          onDeleted={handleDeleted}
        />
      </div>

      {/* Add form modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Add Application" size="lg">
        <ApplicationForm onSuccess={handleFormSuccess} onCancel={() => setShowForm(false)} />
      </Modal>
    </div>
  );
}
