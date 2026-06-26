"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { createApplication, updateApplication } from "@/actions/applications";
import { ApplicationStatus } from "@prisma/client";
import { ALL_STATUSES, STATUS_CONFIG } from "@/lib/utils";
import { JobApplication } from "@/types";
import { CalendarClock, MapPin, User } from "lucide-react";

interface Props {
  application?: JobApplication;
  onSuccess: () => void;
  onCancel: () => void;
}

function toDateValue(d: Date | string | null | undefined): string {
  if (!d) return "";
  return new Date(d).toISOString().split("T")[0];
}

function toDateTimeValue(d: Date | string | null | undefined): string {
  if (!d) return "";
  const iso = new Date(d).toISOString();
  return iso.slice(0, 16); // "YYYY-MM-DDTHH:mm"
}

export function ApplicationForm({ application, onSuccess, onCancel }: Props) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<ApplicationStatus>(application?.status ?? "SAVED");
  const isEdit = !!application;
  const isInterview = status === "INTERVIEW";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const data = new FormData(e.currentTarget);
    const payload = {
      company: data.get("company") as string,
      jobTitle: data.get("jobTitle") as string,
      jobLink: data.get("jobLink") as string,
      location: data.get("location") as string,
      salaryRange: data.get("salaryRange") as string,
      contactPerson: data.get("contactPerson") as string,
      nextStep: (data.get("nextStep") as string) || (isInterview ? "Interview" : ""),
      followUpDate: data.get("followUpDate") as string,
      status: data.get("status") as ApplicationStatus,
      dateApplied: data.get("dateApplied") as string,
      notes: data.get("notes") as string,
    };

    const result = isEdit
      ? await updateApplication(application.id, payload)
      : await createApplication(payload);

    setLoading(false);

    if (!result.success) {
      toast.error(result.error ?? "Something went wrong.");
    } else {
      toast.success(isEdit ? "Application updated" : "Application added");
      onSuccess();
    }
  }

  const appDate = toDateValue(application?.dateApplied) || new Date().toISOString().split("T")[0];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* Company + Title */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input label="Company *" name="company" placeholder="Acme Inc." defaultValue={application?.company} required />
        <Input label="Job Title *" name="jobTitle" placeholder="Software Engineer" defaultValue={application?.jobTitle} required />
      </div>

      {/* Status + Date Applied */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Select
          label="Status"
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
        >
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
          ))}
        </Select>
        <Input label="Date Applied *" name="dateApplied" type="date" defaultValue={appDate} required />
      </div>

      {/* ── INTERVIEW DETAILS — shown only when status = INTERVIEW ── */}
      {isInterview && (
        <div
          className="rounded-xl p-4 space-y-3"
          style={{ background: "var(--accent-sub)", border: "1.5px solid var(--accent)" }}
        >
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4" style={{ color: "var(--accent)" }} />
            <p className="text-sm font-bold" style={{ color: "var(--accent)" }}>Interview Details</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-sub)" }}>
                Interview Date &amp; Time
              </label>
              <input
                name="followUpDate"
                type="datetime-local"
                defaultValue={toDateTimeValue(application?.followUpDate)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-all"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  color: "var(--text)",
                }}
              />
            </div>
            <Input
              label="Location / Format"
              name="location"
              placeholder="Zoom, 123 Main St, Phone…"
              defaultValue={application?.location ?? ""}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Interviewer / Contact"
              name="contactPerson"
              placeholder="Jane Smith (Hiring Manager)"
              defaultValue={application?.contactPerson ?? ""}
            />
            <Input
              label="Next Step"
              name="nextStep"
              placeholder="Technical interview, culture fit…"
              defaultValue={application?.nextStep ?? "Interview"}
            />
          </div>
        </div>
      )}

      {/* ── NON-INTERVIEW FIELDS ── */}
      {!isInterview && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Location"
              name="location"
              placeholder="New York, NY (Remote)"
              defaultValue={application?.location ?? ""}
            />
            <Input
              label="Salary Range"
              name="salaryRange"
              placeholder="$120k – $140k"
              defaultValue={application?.salaryRange ?? ""}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Contact Person"
              name="contactPerson"
              placeholder="Jane Smith (Recruiter)"
              defaultValue={application?.contactPerson ?? ""}
            />
            <Input
              label="Next Step"
              name="nextStep"
              placeholder="Technical interview…"
              defaultValue={application?.nextStep ?? ""}
            />
          </div>

          <Input
            label="Follow-up Date"
            name="followUpDate"
            type="date"
            defaultValue={toDateValue(application?.followUpDate)}
          />
        </>
      )}

      {/* Salary (always shown, but hidden in interview mode since we use the slot differently) */}
      {isInterview && (
        <Input
          label="Salary Range"
          name="salaryRange"
          placeholder="$120k – $140k"
          defaultValue={application?.salaryRange ?? ""}
        />
      )}

      {/* Job link */}
      <Input
        label="Job Link"
        name="jobLink"
        type="url"
        placeholder="https://..."
        defaultValue={application?.jobLink ?? ""}
      />

      {/* Notes */}
      <Textarea
        label="Notes"
        name="notes"
        placeholder="Notes about the role, culture, interview tips…"
        defaultValue={application?.notes ?? ""}
        rows={3}
      />

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>
          {isEdit ? "Save changes" : "Add application"}
        </Button>
      </div>
    </form>
  );
}
