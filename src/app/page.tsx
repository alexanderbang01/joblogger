"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Briefcase, Check, ArrowRight, BarChart2, CalendarDays,
  Bell, Download, TrendingUp, Layers, Clock,
} from "lucide-react";

// ── Animation helpers ─────────────────────────────────────────────────────────
const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: EASE, delay },
});

const fadeIn = (delay = 0) => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.5, ease: EASE, delay },
});

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: EASE, delay },
});

// ── Palette ───────────────────────────────────────────────────────────────────
const C = {
  bg:     "#09090b",
  card:   "#111114",
  el:     "#18181b",
  border: "#27272a",
  text:   "#f5f5f5",
  sub:    "#a1a1aa",
  muted:  "#52525b",
  dim:    "#3f3f46",
  blue:   "#3b82f6",
};

// ── Window chrome ─────────────────────────────────────────────────────────────
function Win({ url, children }: { url?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden", boxShadow: "0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04) inset" }}>
      <div style={{ background: C.bg, padding: "9px 14px", display: "flex", alignItems: "center", gap: 6, borderBottom: `1px solid ${C.border}` }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} style={{ display: "block", width: 10, height: 10, borderRadius: "50%", background: c }} />
        ))}
        {url && <span style={{ flex: 1, textAlign: "center", fontSize: 10, color: C.dim }}>{url}</span>}
      </div>
      {children}
    </div>
  );
}

// ── Mini sidebar ──────────────────────────────────────────────────────────────
function Sidebar({ active = 0 }: { active?: number }) {
  const items = ["Dashboard", "Applications", "Activity", "Calendar", "Analytics"];
  return (
    <div style={{ width: 136, background: C.bg, borderRight: `1px solid ${C.border}`, padding: "12px 8px", flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 8px 10px" }}>
        <div style={{ width: 18, height: 18, background: "#2563eb", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 9, color: "#fff", fontWeight: 700 }}>J</span>
        </div>
        <span style={{ fontSize: 10, fontWeight: 700, color: C.text }}>JobTracker</span>
      </div>
      {items.map((item, i) => (
        <div key={item} style={{ padding: "6px 8px", borderRadius: 5, background: i === active ? "#27272a" : "transparent", marginBottom: 1 }}>
          <span style={{ fontSize: 10, color: i === active ? C.text : C.muted }}>{item}</span>
        </div>
      ))}
    </div>
  );
}

// ── Mockup: Dashboard ─────────────────────────────────────────────────────────
function DashMockup() {
  return (
    <div style={{ display: "flex", height: 340 }}>
      <Sidebar active={0} />
      <div style={{ flex: 1, padding: 14, overflow: "hidden" }}>
        <div style={{ marginBottom: 10 }}>
          <div style={{ height: 13, width: 160, background: C.text, borderRadius: 3, marginBottom: 4, opacity: 0.9 }} />
          <div style={{ height: 9, width: 220, background: C.border, borderRadius: 3 }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 5, marginBottom: 8 }}>
          {[["Total","12",C.text],["Interviews","4","#f59e0b"],["Offers","1","#10b981"],["Rejected","2","#ef4444"],["Rate","75%","#3b82f6"]].map(([l,v,c]) => (
            <div key={l as string} style={{ background: C.el, border: `1px solid ${C.border}`, borderRadius: 7, padding: "7px 6px" }}>
              <div style={{ fontSize: 7, color: C.muted, marginBottom: 3, textTransform: "uppercase", letterSpacing: "0.5px" }}>{l}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: c as string }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 6, marginBottom: 8 }}>
          <div style={{ background: C.el, border: `1px solid ${C.border}`, borderRadius: 7, padding: 9 }}>
            <div style={{ fontSize: 8, fontWeight: 600, color: C.text, marginBottom: 6 }}>Applications over time</div>
            <div style={{ height: 52, display: "flex", alignItems: "flex-end", gap: 2.5 }}>
              {[20,40,28,55,48,70,88].map((h,i) => (
                <div key={i} style={{ flex: 1, height: `${h}%`, background: `rgba(59,130,246,${0.3 + i * 0.09})`, borderRadius: "2px 2px 0 0" }} />
              ))}
            </div>
          </div>
          <div style={{ background: C.el, border: `1px solid ${C.border}`, borderRadius: 7, padding: 9 }}>
            <div style={{ fontSize: 8, fontWeight: 600, color: C.text, marginBottom: 6 }}>By status</div>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>
              <div style={{ width: 50, height: 50, borderRadius: "50%", background: "conic-gradient(#3b82f6 0deg 90deg,#f59e0b 90deg 162deg,#10b981 162deg 198deg,#ef4444 198deg 234deg,#52525b 234deg 360deg)", position: "relative" }}>
                <div style={{ position: "absolute", inset: 12, borderRadius: "50%", background: C.el }} />
              </div>
            </div>
            {[["Applied","#3b82f6"],["Interview","#f59e0b"],["Offer","#10b981"]].map(([l,c]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 2 }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: c, flexShrink: 0 }} />
                <span style={{ fontSize: 8, color: C.sub }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: C.el, border: `1px solid ${C.border}`, borderRadius: 7, overflow: "hidden" }}>
          <div style={{ padding: "6px 9px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 8, fontWeight: 600, color: C.text }}>Recent Applications</span>
            <span style={{ fontSize: 8, color: C.muted }}>View all</span>
          </div>
          {[["S","Stripe","Senior Eng","#f59e0b","Interview"],["L","Linear","Frontend","#3b82f6","Applied"],["V","Vercel","Full Stack","#10b981","Offer"]].map(([init,co,role,c,st]) => (
            <div key={co as string} style={{ display: "flex", alignItems: "center", gap: 7, padding: "5px 9px", borderBottom: `1px solid ${C.border}` }}>
              <div style={{ width: 18, height: 18, borderRadius: 4, background: C.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 8, fontWeight: 700, color: C.text }}>{init}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 9, fontWeight: 600, color: C.text }}>{co}</div>
                <div style={{ fontSize: 7, color: C.muted }}>{role}</div>
              </div>
              <span style={{ fontSize: 7, padding: "1px 5px", borderRadius: 99, background: `${c}22`, color: c as string, fontWeight: 600 }}>{st}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Mockup: Kanban ────────────────────────────────────────────────────────────
function KanbanMockup() {
  const cols: [string, string, { co: string; role: string }[]][] = [
    ["Saved",     "#52525b", [{ co: "Raycast",   role: "React Native" }, { co: "Resend", role: "DevEx" }]],
    ["Applied",   "#3b82f6", [{ co: "Linear",    role: "Frontend Eng" }, { co: "Figma",  role: "Product" }]],
    ["Interview", "#f59e0b", [{ co: "Stripe",    role: "Senior Eng"   }, { co: "Loom",   role: "Backend" }]],
    ["Offer",     "#10b981", [{ co: "Vercel",    role: "Full Stack"   }]],
    ["Rejected",  "#ef4444", [{ co: "Notion",    role: "Software Eng" }]],
  ];
  return (
    <div style={{ display: "flex", height: 340 }}>
      <Sidebar active={1} />
      <div style={{ flex: 1, padding: 12, overflow: "hidden" }}>
        <div style={{ height: 12, width: 120, background: C.text, borderRadius: 3, marginBottom: 10, opacity: 0.9 }} />
        <div style={{ display: "flex", gap: 5, height: 280, overflow: "hidden" }}>
          {cols.map(([status, color, cards]) => (
            <div key={status as string} style={{ flex: 1, background: C.el, border: `1px solid ${C.border}`, borderRadius: 7, padding: 5, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 3, marginBottom: 5 }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: color as string, flexShrink: 0 }} />
                <span style={{ fontSize: 8, fontWeight: 700, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{status}</span>
              </div>
              {(cards as { co: string; role: string }[]).map(({ co, role }) => (
                <div key={co} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 5, padding: "5px 6px", marginBottom: 3 }}>
                  <div style={{ fontSize: 8, fontWeight: 600, color: C.text }}>{co}</div>
                  <div style={{ fontSize: 7, color: C.muted }}>{role}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Mockup: Calendar ──────────────────────────────────────────────────────────
function CalMockup() {
  const days = ["Su","Mo","Tu","We","Th","Fr","Sa"];
  const dots: Record<number, string[]> = {
    5: ["#f59e0b"], 10: ["#3b82f6","#f59e0b"], 14: ["#10b981"],
    18: ["#3b82f6"], 22: ["#f59e0b","#ef4444"], 27: ["#10b981"],
  };
  const today = 26;
  const cells = Array.from({ length: 35 }, (_, i) => i < 3 ? 0 : i - 2);
  return (
    <div style={{ display: "flex", height: 340 }}>
      <Sidebar active={3} />
      <div style={{ flex: 1, padding: 12, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ height: 12, width: 100, background: C.text, borderRadius: 3, opacity: 0.9 }} />
          <div style={{ display: "flex", gap: 3 }}>
            {[18, 36, 18].map((w, i) => <div key={i} style={{ width: w, height: 18, background: C.el, borderRadius: 4 }} />)}
          </div>
        </div>
        <div style={{ background: C.el, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
          <div style={{ padding: "6px 10px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 9, fontWeight: 700, color: C.text }}>June 2026</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", padding: "5px 5px 2px" }}>
            {days.map((d) => <div key={d} style={{ textAlign: "center", fontSize: 7, color: C.muted, paddingBottom: 3, fontWeight: 700 }}>{d}</div>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 1, padding: "0 5px 6px" }}>
            {cells.map((day, i) => {
              const isToday = day === today;
              const evDots = dots[day] ?? [];
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "3px 1px", borderRadius: 5, background: isToday ? "#3b82f6" : "transparent" }}>
                  <span style={{ fontSize: 8, fontWeight: isToday ? 700 : 400, color: day === 0 ? C.border : isToday ? "#fff" : C.text }}>{day || ""}</span>
                  {evDots.length > 0 && (
                    <div style={{ display: "flex", gap: 1.5, marginTop: 1 }}>
                      {evDots.map((c, j) => <span key={j} style={{ width: 3, height: 3, borderRadius: "50%", background: isToday ? "rgba(255,255,255,0.7)" : c }} />)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ marginTop: 7, background: C.el, border: `1px solid ${C.border}`, borderRadius: 7, overflow: "hidden" }}>
          <div style={{ padding: "5px 9px", borderBottom: `1px solid ${C.border}` }}>
            <span style={{ fontSize: 8, fontWeight: 600, color: C.text }}>Next 7 Days</span>
          </div>
          {[["Jun 27","Second round interview","Loom","#f59e0b"],["Jun 28","Technical Interview","Stripe","#f59e0b"],["Jul 1","Negotiate offer","Vercel","#10b981"]].map(([date,title,co,c]) => (
            <div key={co as string} style={{ display: "flex", alignItems: "center", gap: 7, padding: "5px 9px", borderBottom: `1px solid ${C.border}` }}>
              <div style={{ width: 24, height: 24, borderRadius: 4, background: C.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 6, color: C.text, textAlign: "center", lineHeight: 1.3 }}>{date}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 8, fontWeight: 600, color: C.text }}>{title}</div>
                <div style={{ fontSize: 7, color: C.muted }}>{co}</div>
              </div>
              <span style={{ fontSize: 7, padding: "1px 5px", borderRadius: 99, background: `${c}22`, color: c as string, flexShrink: 0 }}>Interview</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Tab config ────────────────────────────────────────────────────────────────
const TABS = [
  { id: "dashboard",    label: "Dashboard",    desc: "All your stats, charts, and recent activity." },
  { id: "applications", label: "Kanban Board", desc: "Drag cards through stages to track your pipeline." },
  { id: "calendar",     label: "Calendar",     desc: "Interviews, follow-ups, and deadlines on one grid." },
] as const;
type TabId = typeof TABS[number]["id"];

// ── Features ──────────────────────────────────────────────────────────────────
const FEATURES = [
  { icon: BarChart2,    title: "Live Dashboard",     desc: "Stats, charts, and recent activity the moment you open the app." },
  { icon: Layers,       title: "Kanban Pipeline",    desc: "Drag and drop applications between stages with instant updates." },
  { icon: CalendarDays, title: "Interview Calendar", desc: "A real calendar that shows follow-ups, deadlines, and interviews." },
  { icon: TrendingUp,   title: "Analytics",          desc: "Response rate, funnel visualisation, and application trends." },
  { icon: Bell,         title: "Reminders",          desc: "Get notified before follow-up dates slip through the cracks." },
  { icon: Download,     title: "CSV Export",         desc: "Export your entire application history to a spreadsheet anytime." },
];

// ── Page ──────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");

  return (
    <div style={{ background: C.bg, color: C.text, fontFamily: "var(--font-inter), -apple-system, sans-serif", minHeight: "100vh", overflowX: "hidden" }}>

      {/* ── NAV ── */}
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        style={{ position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: `1px solid rgba(255,255,255,0.06)`, background: "rgba(9,9,11,0.75)" }}
      >
        <div style={{ maxWidth: 1140, margin: "0 auto", padding: "0 24px", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 26, height: 26, background: "#2563eb", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Briefcase style={{ width: 13, height: 13, color: "#fff" }} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 14, color: C.text, letterSpacing: "-0.2px" }}>JobTracker</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Link href="/login" style={{ fontSize: 13, fontWeight: 500, color: C.muted, textDecoration: "none", padding: "6px 12px" }}>
              Sign in
            </Link>
            <Link href="/register" style={{ fontSize: 13, fontWeight: 600, color: "#fff", background: "#2563eb", padding: "7px 16px", borderRadius: 7, textDecoration: "none", letterSpacing: "-0.1px" }}>
              Get started
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* ── HERO ── */}
      <section style={{ maxWidth: 1140, margin: "0 auto", padding: "88px 24px 72px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56, alignItems: "center" }}>

          {/* Left: text */}
          <div>
            <motion.div {...fadeIn(0.05)} style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 99, padding: "5px 13px", marginBottom: 24 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#3b82f6", display: "inline-block" }} />
              <span style={{ fontSize: 12, color: "#93c5fd", fontWeight: 500, letterSpacing: "0.1px" }}>Free to use · No account required to look around</span>
            </motion.div>

            <motion.h1 {...fadeUp(0.1)} style={{ fontSize: "clamp(44px,4.5vw,64px)", fontWeight: 800, lineHeight: 1.06, letterSpacing: "-2.5px", marginBottom: 20, color: C.text }}>
              Your job search.<br />
              <span style={{ background: "linear-gradient(135deg, #60a5fa 0%, #818cf8 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Finally organized.
              </span>
            </motion.h1>

            <motion.p {...fadeUp(0.18)} style={{ fontSize: 16, color: C.sub, lineHeight: 1.7, marginBottom: 32, maxWidth: 420 }}>
              Track every application, schedule interviews, and know exactly where every opportunity stands — in one clean dashboard.
            </motion.p>

            <motion.div {...fadeUp(0.25)} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link href="/register" style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "#2563eb", color: "#fff", padding: "12px 22px", borderRadius: 9, fontWeight: 600, fontSize: 14, textDecoration: "none", letterSpacing: "-0.2px" }}>
                Start for free
                <ArrowRight style={{ width: 14, height: 14 }} />
              </Link>
              <Link href="/login" style={{ display: "inline-flex", alignItems: "center", gap: 7, background: C.el, color: C.sub, border: `1px solid ${C.border}`, padding: "12px 22px", borderRadius: 9, fontWeight: 500, fontSize: 14, textDecoration: "none" }}>
                Sign in
              </Link>
            </motion.div>

            <motion.div {...fadeIn(0.4)} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24 }}>
              {["No credit card", "Free forever", "Export anytime"].map((t, i) => (
                <span key={t} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: C.muted }}>
                  {i > 0 && <span style={{ color: C.dim }}>·</span>}
                  <Check style={{ width: 11, height: 11, color: "#4ade80" }} />
                  {t}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Right: tilted window */}
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
            style={{ position: "relative" }}
          >
            {/* Glow behind window */}
            <div style={{ position: "absolute", inset: -24, background: "radial-gradient(ellipse at 60% 40%, rgba(59,130,246,0.22) 0%, transparent 65%)", pointerEvents: "none", borderRadius: 24 }} />
            <div style={{ perspective: "1200px" }}>
              <div style={{ transform: "rotateY(-6deg) rotateX(3deg)", transformStyle: "preserve-3d" }}>
                <Win url="localhost:3000/dashboard">
                  <DashMockup />
                </Win>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── STATS STRIP ── */}
      <motion.section
        {...inView(0)}
        style={{ borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, background: "rgba(17,17,20,0.8)" }}
      >
        <div style={{ maxWidth: 1140, margin: "0 auto", padding: "28px 24px", display: "flex", alignItems: "center", justifyContent: "center", gap: 0 }}>
          {[
            { n: "100+", label: "Applications tracked" },
            { n: "0",    label: "Missed follow-ups" },
            { n: "∞",    label: "Hours saved on spreadsheets" },
          ].map(({ n, label }, i) => (
            <div key={label} style={{ flex: 1, textAlign: "center", borderRight: i < 2 ? `1px solid ${C.border}` : "none", padding: "0 24px" }}>
              <div style={{ fontSize: 30, fontWeight: 800, color: C.blue, letterSpacing: "-1px", lineHeight: 1 }}>{n}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 5, letterSpacing: "0.1px" }}>{label}</div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* ── FEATURE SHOWCASE ── */}
      <section style={{ maxWidth: 1140, margin: "0 auto", padding: "88px 24px" }}>
        <motion.div {...inView(0)} style={{ textAlign: "center", marginBottom: 56 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: C.blue, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 12 }}>Everything in one place</p>
          <h2 style={{ fontSize: "clamp(28px,3.5vw,44px)", fontWeight: 800, letterSpacing: "-1.5px", marginBottom: 14, color: C.text }}>
            Built for the whole search,<br />not just the apply button.
          </h2>
          <p style={{ fontSize: 15, color: C.sub, maxWidth: 440, margin: "0 auto", lineHeight: 1.65 }}>
            Every stage of your job hunt, from saving a listing to signing an offer.
          </p>
        </motion.div>

        {/* Tab nav */}
        <motion.div {...inView(0.05)} style={{ display: "flex", borderBottom: `1px solid ${C.border}`, marginBottom: 32, gap: 0 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: "10px 24px", fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer", background: "transparent",
                color: activeTab === t.id ? C.text : C.muted,
                borderBottom: activeTab === t.id ? `2px solid ${C.blue}` : "2px solid transparent",
                transition: "all 0.15s",
                marginBottom: -1,
              }}
            >
              {t.label}
            </button>
          ))}
        </motion.div>

        <motion.div
          {...inView(0.08)}
          style={{ position: "relative" }}
        >
          <div style={{ position: "absolute", inset: -2, background: "radial-gradient(ellipse at 50% 80%, rgba(59,130,246,0.12) 0%, transparent 60%)", pointerEvents: "none" }} />
          <Win url={`localhost:3000/${activeTab}`}>
            {activeTab === "dashboard"    && <DashMockup />}
            {activeTab === "applications" && <KanbanMockup />}
            {activeTab === "calendar"     && <CalMockup />}
          </Win>
        </motion.div>
      </section>

      {/* ── FEATURE GRID ── */}
      <section style={{ maxWidth: 1140, margin: "0 auto", padding: "0 24px 88px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 1, border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              {...inView(i * 0.06)}
              style={{
                padding: "28px 28px",
                background: C.card,
                borderRight: i % 2 === 0 ? `1px solid ${C.border}` : "none",
                borderBottom: i < 4 ? `1px solid ${C.border}` : "none",
              }}
            >
              <div style={{ width: 34, height: 34, background: "rgba(59,130,246,0.08)", border: `1px solid rgba(59,130,246,0.18)`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                <Icon style={{ width: 15, height: 15, color: C.blue }} />
              </div>
              <p style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 7, letterSpacing: "-0.2px" }}>{title}</p>
              <p style={{ fontSize: 13, color: C.sub, lineHeight: 1.65 }}>{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ maxWidth: 1140, margin: "0 auto 88px", padding: "0 24px" }}>
        <motion.div
          {...inView(0)}
          style={{ position: "relative", overflow: "hidden", borderRadius: 16, padding: "72px 56px", textAlign: "center", background: "linear-gradient(135deg, #0f1d3d 0%, #0e1230 50%, #12102a 100%)", border: `1px solid rgba(59,130,246,0.2)` }}
        >
          <div style={{ position: "absolute", top: -80, left: "50%", transform: "translateX(-50%)", width: 500, height: 280, background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 65%)", pointerEvents: "none" }} />
          <p style={{ fontSize: 11, fontWeight: 600, color: "#93c5fd", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 16, position: "relative" }}>Get started today</p>
          <h2 style={{ fontSize: "clamp(28px,4vw,48px)", fontWeight: 800, letterSpacing: "-1.5px", marginBottom: 14, position: "relative", color: C.text }}>
            Take control of your<br />job search.
          </h2>
          <p style={{ fontSize: 15, color: "#93c5fd", marginBottom: 32, maxWidth: 380, margin: "0 auto 32px", lineHeight: 1.6, position: "relative" }}>
            Create your free account and go from chaos to clarity in under a minute.
          </p>
          <Link href="/register" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#2563eb", color: "#fff", padding: "13px 26px", borderRadius: 10, fontWeight: 600, fontSize: 14, textDecoration: "none", position: "relative", letterSpacing: "-0.2px" }}>
            Create free account
            <ArrowRight style={{ width: 15, height: 15 }} />
          </Link>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: `1px solid ${C.border}`, padding: "28px 24px" }}>
        <div style={{ maxWidth: 1140, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 20, height: 20, background: "#2563eb", borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Briefcase style={{ width: 10, height: 10, color: "#fff" }} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 12, color: C.text }}>JobTracker</span>
          </div>
          <p style={{ fontSize: 12, color: C.dim }}>Built for job seekers who mean business.</p>
        </div>
      </footer>
    </div>
  );
}
