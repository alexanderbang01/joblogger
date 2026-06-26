"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { X, ExternalLink, MapPin, DollarSign, User, ChevronRight, Clock, Pencil, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { ApplicationForm } from "./ApplicationForm";
import { deleteApplication } from "@/actions/applications";
import { formatDate, formatRelative, STATUS_CONFIG } from "@/lib/utils";
import { JobApplication, ActivityLog } from "@/types";

interface Props {
  application: JobApplication | null;
  logs: ActivityLog[];
  onClose: () => void;
  onDeleted: () => void;
}

type Tab = "overview" | "timeline" | "notes";

function Field({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 mt-0.5 shrink-0" style={{ color: "var(--text-muted)" }} />
      <div className="min-w-0">
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{label}</p>
        <p className="text-sm mt-0.5 break-words" style={{ color: "var(--text)" }}>{value}</p>
      </div>
    </div>
  );
}

export function ApplicationDetail({ application, logs, onClose, onDeleted }: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function handleDelete() {
    if (!application) return;
    setDeleteLoading(true);
    const result = await deleteApplication(application.id);
    setDeleteLoading(false);
    if (result.success) {
      toast.success("Application deleted");
      setShowDelete(false);
      onDeleted();
    }
  }

  const appLogs = logs.filter((l) => l.applicationId === application?.id);

  return (
    <>
      <AnimatePresence>
        {application && (
          <>
            {/* Backdrop (mobile only) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 bg-black/30 lg:hidden"
              onClick={onClose}
            />

            {/* Panel */}
            <motion.div
              initial={{ x: 360, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 360, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="fixed top-0 right-0 z-40 h-full w-full max-w-[380px] flex flex-col overflow-hidden shadow-2xl lg:relative lg:shadow-none lg:z-auto"
              style={{
                background: "var(--bg-card)",
                borderLeft: "1px solid var(--border)",
              }}
            >
              {/* Header */}
              <div className="px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wide font-medium" style={{ color: "var(--text-muted)" }}>
                      Application Details
                    </p>
                    <h2 className="mt-1 text-base font-semibold truncate" style={{ color: "var(--text)" }}>
                      {application.company}
                    </h2>
                    <p className="text-sm truncate" style={{ color: "var(--text-sub)" }}>
                      {application.jobTitle}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <StatusBadge status={application.status} />
                      {application.jobLink && (
                        <a
                          href={application.jobLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs flex items-center gap-1 hover:underline"
                          style={{ color: "var(--accent)" }}
                        >
                          <ExternalLink className="h-3 w-3" />
                          View posting
                        </a>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="shrink-0 p-1.5 rounded-md transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 mt-4">
                  {(["overview", "timeline", "notes"] as Tab[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      className="px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors"
                      style={{
                        background: tab === t ? "var(--bg-sub)" : "transparent",
                        color: tab === t ? "var(--text)" : "var(--text-muted)",
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                {tab === "overview" && (
                  <div className="space-y-4">
                    {application.location && (
                      <Field icon={MapPin} label="Location" value={application.location} />
                    )}
                    <Field icon={Clock} label="Date Applied" value={formatDate(application.dateApplied)} />
                    {application.salaryRange && (
                      <Field icon={DollarSign} label="Salary Range" value={application.salaryRange} />
                    )}
                    {application.contactPerson && (
                      <Field icon={User} label="Contact Person" value={application.contactPerson} />
                    )}
                    {application.nextStep && (
                      <Field icon={ChevronRight} label="Next Step" value={application.nextStep} />
                    )}
                    {application.followUpDate && (
                      <Field icon={Clock} label="Follow-up Date" value={formatDate(application.followUpDate)} />
                    )}
                    {application.notes && (
                      <div className="pt-2" style={{ borderTop: "1px solid var(--border-sub)" }}>
                        <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>Notes</p>
                        <p className="text-sm whitespace-pre-wrap" style={{ color: "var(--text-sub)" }}>
                          {application.notes}
                        </p>
                      </div>
                    )}
                    {!application.location && !application.salaryRange && !application.contactPerson && !application.notes && (
                      <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                        No additional details. Edit to add more info.
                      </p>
                    )}
                  </div>
                )}

                {tab === "timeline" && (
                  <div className="relative">
                    <div className="absolute left-[7px] top-2 bottom-2 w-px" style={{ background: "var(--border)" }} />
                    <div className="space-y-4">
                      {appLogs.length === 0 ? (
                        <p className="text-sm" style={{ color: "var(--text-muted)" }}>No history yet.</p>
                      ) : (
                        appLogs.map((log) => (
                          <div key={log.id} className="flex gap-3 relative">
                            <div className="shrink-0 mt-1 h-3.5 w-3.5 rounded-full border-2 z-10 relative"
                              style={{ borderColor: "var(--accent)", background: "var(--bg-card)" }} />
                            <div className="pb-1">
                              <p className="text-sm" style={{ color: "var(--text)" }}>
                                {log.action === "created" ? "Application added" :
                                 log.action === "status_changed"
                                   ? `Status changed to ${STATUS_CONFIG[log.toStatus!].label}`
                                   : "Details updated"}
                              </p>
                              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                                {formatRelative(log.createdAt)}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {tab === "notes" && (
                  <div>
                    {application.notes ? (
                      <p className="text-sm whitespace-pre-wrap leading-relaxed" style={{ color: "var(--text-sub)" }}>
                        {application.notes}
                      </p>
                    ) : (
                      <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                        No notes yet. Edit the application to add notes.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-4 flex gap-2" style={{ borderTop: "1px solid var(--border)" }}>
                <Button variant="secondary" size="sm" onClick={() => setShowEdit(true)} className="flex-1">
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => setShowDelete(true)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit Application" size="lg">
        {application && (
          <ApplicationForm
            application={application}
            onSuccess={() => setShowEdit(false)}
            onCancel={() => setShowEdit(false)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete application"
        description={`Remove ${application?.company} — ${application?.jobTitle}? This cannot be undone.`}
        loading={deleteLoading}
      />
    </>
  );
}
