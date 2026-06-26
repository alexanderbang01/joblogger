"use client";

import { ApplicationsLineChart } from "@/components/dashboard/ApplicationsLineChart";
import { StatusDonutChart } from "@/components/dashboard/StatusDonutChart";
import { DashboardStats } from "@/types";

interface Props {
  stats: DashboardStats;
  chartData: { month: string; count: number }[];
  topCompanies: { company: string; count: number }[];
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
      <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--text)" }}>{title}</h3>
      {children}
    </div>
  );
}

function StatRow({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span style={{ color: "var(--text-sub)" }}>{label}</span>
        <span className="font-medium" style={{ color: "var(--text)" }}>{value}</span>
      </div>
      <div className="h-1.5 rounded-full" style={{ background: "var(--border)" }}>
        <div className="h-1.5 rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function AnalyticsClient({ stats, chartData, topCompanies }: Props) {
  const conversionRate = stats.applied > 0
    ? Math.round((stats.interviews / stats.applied) * 100)
    : 0;
  const offerRate = stats.interviews > 0
    ? Math.round((stats.offers / stats.interviews) * 100)
    : 0;

  return (
    <div className="px-6 py-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold" style={{ color: "var(--text)" }}>Analytics</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-sub)" }}>Insights about your job search.</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Applications", value: stats.total, color: "var(--text)" },
          { label: "Interview Rate", value: `${conversionRate}%`, color: "#f59e0b" },
          { label: "Offer Rate", value: `${offerRate}%`, color: "#10b981" },
          { label: "Response Rate", value: `${stats.responseRate}%`, color: "#3b82f6" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl p-5" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
            <p className="text-xs font-medium uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>{kpi.label}</p>
            <p className="mt-2 text-2xl font-bold" style={{ color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Applications over time */}
        <Card title="Applications Over Time">
          <ApplicationsLineChart data={chartData} />
        </Card>

        {/* Status breakdown */}
        <Card title="Status Breakdown">
          <StatusDonutChart stats={stats} />
        </Card>

        {/* Funnel */}
        <Card title="Application Funnel">
          <div className="space-y-3">
            <StatRow label="Applied" value={stats.applied} max={stats.total} />
            <StatRow label="Interview" value={stats.interviews} max={stats.total} />
            <StatRow label="Offer" value={stats.offers} max={stats.total} />
            <StatRow label="Rejected" value={stats.rejected} max={stats.total} />
          </div>
        </Card>
      </div>
    </div>
  );
}
