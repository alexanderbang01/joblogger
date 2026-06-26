"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { DashboardStats } from "@/types";
import { STATUS_CONFIG } from "@/lib/utils";
import { ApplicationStatus } from "@prisma/client";

interface Props {
  stats: DashboardStats;
}

const STATUS_ENTRIES: [ApplicationStatus, keyof DashboardStats][] = [
  ["APPLIED", "applied"],
  ["INTERVIEW", "interviews"],
  ["OFFER", "offers"],
  ["REJECTED", "rejected"],
  ["SAVED", "saved"],
];

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div
      className="rounded-lg px-3 py-2 text-sm shadow-lg"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        color: "var(--text)",
      }}
    >
      <p className="font-medium">{name}</p>
      <p style={{ color: "var(--text-sub)" }}>{value} applications</p>
    </div>
  );
}

export function StatusDonutChart({ stats }: Props) {
  const data = STATUS_ENTRIES.map(([status, key]) => ({
    name: STATUS_CONFIG[status].label,
    value: stats[key] as number,
    color: STATUS_CONFIG[status].chartColor,
  })).filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48" style={{ color: "var(--text-muted)" }}>
        <p className="text-sm">No data yet</p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <ResponsiveContainer width={140} height={140}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={42}
            outerRadius={65}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex-1 space-y-1.5">
        {data.map((entry) => {
          const pct = Math.round((entry.value / (stats.total || 1)) * 100);
          return (
            <div key={entry.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ background: entry.color }} />
                <span style={{ color: "var(--text-sub)" }}>{entry.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span style={{ color: "var(--text)" }} className="font-medium">{entry.value}</span>
                <span style={{ color: "var(--text-muted)" }}>({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
