"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Briefcase, Check, ArrowLeft } from "lucide-react";
import { LoginForm } from "./LoginForm";

const EASE = [0.22, 1, 0.36, 1] as const;

const features = [
  "Kanban board to visualise your full pipeline",
  "Interview calendar with automatic sync",
  "Analytics to track your response rate",
  "Activity log with complete history",
];

const recentApps = [
  { init: "S", company: "Stripe",  role: "Senior Engineer",   color: "#f59e0b", status: "Interview" },
  { init: "L", company: "Linear",  role: "Frontend Engineer",  color: "#3b82f6", status: "Applied"   },
  { init: "V", company: "Vercel",  role: "Full Stack Eng",     color: "#10b981", status: "Offer"     },
];

export function LoginPageClient() {
  return (
    <div className="h-screen grid grid-cols-1 lg:grid-cols-2 overflow-hidden">

      {/* ── LEFT: Branding ── */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.65, ease: EASE }}
        className="hidden lg:flex flex-col relative overflow-hidden"
        style={{ background: "#09090b", padding: "36px 48px" }}
      >
        {/* Grid pattern */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
        {/* Glow */}
        <div style={{ position: "absolute", top: -80, left: "30%", width: 480, height: 360, background: "radial-gradient(circle, rgba(59,130,246,0.16) 0%, transparent 65%)", pointerEvents: "none" }} />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.15 }}
        >
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 9, textDecoration: "none", position: "relative", flexShrink: 0 }}>
            <div style={{ width: 30, height: 30, background: "#2563eb", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Briefcase style={{ width: 15, height: 15, color: "#fff" }} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 15, color: "#f5f5f5" }}>JobTracker</span>
          </Link>
        </motion.div>

        {/* Headline + features */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", padding: "32px 0" }}>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.2 }}
            style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-1.5px", color: "#f5f5f5", marginBottom: 12 }}
          >
            Track every<br />application.<br />
            <span style={{ color: "#60a5fa" }}>Land the job.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.28 }}
            style={{ fontSize: 14, color: "#71717a", marginBottom: 28, lineHeight: 1.65, maxWidth: 360 }}
          >
            A clean dashboard for your entire job search — from first click to signed offer.
          </motion.p>

          <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
            {features.map((f, i) => (
              <motion.div
                key={f}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, ease: EASE, delay: 0.35 + i * 0.07 }}
                style={{ display: "flex", alignItems: "center", gap: 10 }}
              >
                <div style={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Check style={{ width: 9, height: 9, color: "#60a5fa" }} />
                </div>
                <span style={{ fontSize: 13, color: "#a1a1aa" }}>{f}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Mini app preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.65 }}
          style={{ background: "#111114", border: "1px solid #27272a", borderRadius: 12, overflow: "hidden", flexShrink: 0 }}
        >
          <div style={{ padding: "8px 12px", borderBottom: "1px solid #1c1c1f", display: "flex", alignItems: "center", gap: 5 }}>
            {["#ff5f57","#febc2e","#28c840"].map((c) => (
              <span key={c} style={{ display: "block", width: 8, height: 8, borderRadius: "50%", background: c }} />
            ))}
            <span style={{ fontSize: 10, color: "#3f3f46", marginLeft: 6 }}>Recent Applications</span>
          </div>
          {recentApps.map(({ init, company, role, color, status }, i) => (
            <div key={company} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderBottom: i < recentApps.length - 1 ? "1px solid #1a1a1f" : "none" }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: "#1e1e23", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#f5f5f5" }}>{init}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#f5f5f5" }}>{company}</div>
                <div style={{ fontSize: 11, color: "#52525b" }}>{role}</div>
              </div>
              <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 99, background: `${color}22`, color, fontWeight: 600, flexShrink: 0 }}>{status}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* ── RIGHT: Form ── */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
        className="flex flex-col items-center justify-center px-8 relative"
        style={{ background: "#111114" }}
      >
        {/* Back link */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          style={{ position: "absolute", top: 24, left: 24 }}
        >
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#52525b", textDecoration: "none", fontWeight: 500 }}>
            <ArrowLeft style={{ width: 13, height: 13 }} />
            Home
          </Link>
        </motion.div>

        {/* Mobile logo */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE, delay: 0.15 }}
          className="flex lg:hidden items-center gap-2.5 mb-8"
        >
          <div style={{ width: 26, height: 26, background: "#2563eb", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Briefcase style={{ width: 13, height: 13, color: "#fff" }} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 14, color: "#f5f5f5" }}>JobTracker</span>
        </motion.div>

        <div style={{ width: "100%", maxWidth: 360 }}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.22 }}
            style={{ marginBottom: 28 }}
          >
            <h1 style={{ fontSize: 28, fontWeight: 800, color: "#f5f5f5", letterSpacing: "-0.75px", marginBottom: 7, lineHeight: 1.15 }}>
              Welcome back
            </h1>
            <p style={{ fontSize: 14, color: "#71717a", lineHeight: 1.5 }}>
              Sign in to continue tracking your applications.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.3 }}
          >
            <LoginForm />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.4 }}
            style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #1c1c1f", textAlign: "center" }}
          >
            <p style={{ fontSize: 13, color: "#52525b" }}>
              Don&apos;t have an account?{" "}
              <Link href="/register" style={{ color: "#60a5fa", fontWeight: 600, textDecoration: "none" }}>
                Create one for free
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
