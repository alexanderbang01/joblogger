"use client";

import { motion } from "framer-motion";
import { DashboardStats } from "@/types";

interface StatCardProps {
  label: string;
  value: number | string;
  index: number;
  accent?: string;
  suffix?: string;
}

function StatCard({ label, value, index, accent, suffix }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.25 }}
      className="rounded-xl p-5"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        boxShadow: "var(--shadow)",
      }}
    >
      <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
        {label}
      </p>
      <div className="mt-3 flex items-baseline gap-1">
        <span
          className="text-3xl font-bold leading-none"
          style={{ color: accent ?? "var(--text)" }}
        >
          {value}
        </span>
        {suffix && (
          <span className="text-base font-semibold" style={{ color: accent ?? "var(--text-sub)" }}>
            {suffix}
          </span>
        )}
      </div>
    </motion.div>
  );
}

export function StatsCards({ stats }: { stats: DashboardStats }) {
  const cards = [
    { label: "Total", value: stats.total },
    { label: "Interviews", value: stats.interviews, accent: "#f59e0b" },
    { label: "Offers", value: stats.offers, accent: "#10b981" },
    { label: "Rejected", value: stats.rejected, accent: "#ef4444" },
    { label: "Response Rate", value: stats.responseRate, suffix: "%", accent: "#3b82f6" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((c, i) => (
        <StatCard key={c.label} {...c} index={i} />
      ))}
    </div>
  );
}
