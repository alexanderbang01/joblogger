"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  useSensor,
  useSensors,
  PointerSensor,
  DragOverEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { updateApplicationStatus } from "@/actions/applications";
import { ALL_STATUSES, STATUS_CONFIG, formatDate } from "@/lib/utils";
import { JobApplication, ApplicationStatus } from "@/types";

interface CardProps {
  app: JobApplication;
  onClick: (app: JobApplication) => void;
  isDragging?: boolean;
}

function KanbanCard({ app, onClick, isDragging }: CardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortDragging } = useSortable({ id: app.id });

  const mergedStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    opacity: isSortDragging ? 0.3 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={mergedStyle}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        e.stopPropagation();
        onClick(app);
      }}
      className="rounded-lg p-3.5 cursor-pointer select-none transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>{app.company}</p>
          <p className="text-xs mt-0.5 truncate" style={{ color: "var(--text-sub)" }}>{app.jobTitle}</p>
        </div>
        {app.jobLink && (
          <a
            href={app.jobLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 mt-0.5 hover:text-blue-500 transition-colors"
            style={{ color: "var(--text-muted)" }}
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
      {app.location && (
        <p className="mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>{app.location}</p>
      )}
      <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>{formatDate(app.dateApplied)}</p>
    </div>
  );
}

function OverlayCard({ app }: { app: JobApplication }) {
  return (
    <div
      className="rounded-lg p-3.5 shadow-2xl rotate-1 w-56"
      style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
    >
      <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{app.company}</p>
      <p className="text-xs mt-0.5" style={{ color: "var(--text-sub)" }}>{app.jobTitle}</p>
    </div>
  );
}

interface Props {
  applications: JobApplication[];
  onSelect: (app: JobApplication) => void;
}

export function KanbanBoard({ applications, onSelect }: Props) {
  const [apps, setApps] = useState(applications);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const activeApp = activeId ? apps.find((a) => a.id === activeId) : null;

  const byStatus = ALL_STATUSES.reduce((acc, s) => {
    acc[s] = apps.filter((a) => a.status === s);
    return acc;
  }, {} as Record<ApplicationStatus, JobApplication[]>);

  function handleDragStart(e: DragStartEvent) {
    setActiveId(e.active.id as string);
  }

  function handleDragOver(e: DragOverEvent) {
    setOverId((e.over?.id as string) ?? null);
  }

  async function handleDragEnd(e: DragEndEvent) {
    setActiveId(null);
    setOverId(null);
    const { active, over } = e;
    if (!over) return;

    const draggedApp = apps.find((a) => a.id === active.id);
    if (!draggedApp) return;

    const targetStatus = ALL_STATUSES.find((s) => s === over.id)
      ?? apps.find((a) => a.id === over.id)?.status;

    if (!targetStatus || targetStatus === draggedApp.status) return;

    setApps((prev) =>
      prev.map((a) => (a.id === draggedApp.id ? { ...a, status: targetStatus } : a))
    );

    const result = await updateApplicationStatus(draggedApp.id, targetStatus);
    if (!result.success) {
      setApps((prev) =>
        prev.map((a) => (a.id === draggedApp.id ? { ...a, status: draggedApp.status } : a))
      );
      toast.error("Failed to update status");
    } else {
      toast.success(`Moved to ${STATUS_CONFIG[targetStatus].label}`);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3 overflow-x-auto pb-4">
        {ALL_STATUSES.map((status) => {
          const config = STATUS_CONFIG[status];
          const cards = byStatus[status];
          const isOver = overId === status;

          return (
            <div
              key={status}
              id={status}
              className="flex-shrink-0 w-60 flex flex-col rounded-xl transition-colors"
              style={{
                background: isOver ? "var(--accent-sub)" : "var(--bg-sub)",
                border: `1px solid ${isOver ? "var(--accent)" : "var(--border)"}`,
                minHeight: 200,
              }}
            >
              {/* Column header */}
              <div className="px-3 pt-3 pb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: config.dot }} />
                  <span className="text-xs font-semibold" style={{ color: "var(--text)" }}>
                    {config.label}
                  </span>
                </div>
                <span
                  className="text-xs font-medium px-1.5 py-0.5 rounded"
                  style={{ background: "var(--border)", color: "var(--text-muted)" }}
                >
                  {cards.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 px-2 pb-3 space-y-2">
                <SortableContext items={cards.map((a) => a.id)} strategy={verticalListSortingStrategy}>
                  {cards.map((app) => (
                    <KanbanCard key={app.id} app={app} onClick={onSelect} />
                  ))}
                </SortableContext>
                {cards.length === 0 && (
                  <div
                    className="flex items-center justify-center rounded-lg border-dashed text-xs py-6"
                    style={{ border: "1px dashed var(--border)", color: "var(--text-muted)" }}
                  >
                    Drop here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <DragOverlay>
        {activeApp && <OverlayCard app={activeApp} />}
      </DragOverlay>
    </DndContext>
  );
}
