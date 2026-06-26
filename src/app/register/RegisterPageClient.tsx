"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Briefcase, Check, ArrowLeft, TrendingUp } from "lucide-react";
import { RegisterForm } from "./RegisterForm";

const EASE = [0.22, 1, 0.36, 1] as const;

const features = [
  "Free to use — always",
  "No credit card required",
  "All your data, fully private",
  "Export your applications anytime",
];

const stats = [
  { value: "100+", label: "Applications tracked", color: "#60a5fa" },
  { value: "4×",   label: "More organised",        color: "#a78bfa" },
  { value: "0",    label: "Missed follow-ups",      color: "#34d399" },
];

export function RegisterPageClient() {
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
        {/* Grid */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
        {/* Purple glow */}
        <div style={{ position: "absolute", top: -60, right: "10%", width: 440, height: 320, background: "radial-gradient(circle, rgba(139,92,246,0.14) 0%, transparent 65%)", pointerEvents: "none" }} />
        {/* Blue glow bottom */}
        <div style={{ position: "absolute", bottom: "15%", left: -40, width: 280, height: 280, background: "radial-gradient(circle, rgba(59,130,246,0.09) 0%, transparent 65%)", pointerEvents: "none" }} />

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
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", padding: "28px 0" }}>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE, delay: 0.22 }}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.22)", borderRadius: 99, padding: "4px 12px", width: "fit-content", marginBottom: 16 }}
          >
            <TrendingUp style={{ width: 11, height: 11, color: "#a78bfa" }} />
            <span style={{ fontSize: 11, color: "#a78bfa", fontWeight: 500 }}>Start for free today</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.27 }}
            style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-1.5px", color: "#f5f5f5", marginBottom: 12 }}
          >
            Your job search<br />starts{" "}
            <span style={{ background: "linear-gradient(135deg, #60a5fa, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              here.
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.33 }}
            style={{ fontSize: 14, color: "#71717a", marginBottom: 28, lineHeight: 1.65, maxWidth: 360 }}
          >
            Stop losing track of applications in spreadsheets. Get a dashboard built for job seekers.
          </motion.p>

          <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
            {features.map((f, i) => (
              <motion.div
                key={f}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, ease: EASE, delay: 0.4 + i * 0.07 }}
                style={{ display: "flex", alignItems: "center", gap: 10 }}
              >
                <div style={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Check style={{ width: 9, height: 9, color: "#a78bfa" }} />
                </div>
                <span style={{ fontSize: 13, color: "#a1a1aa" }}>{f}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Stats card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.7 }}
          style={{ background: "#111114", border: "1px solid #27272a", borderRadius: 12, overflow: "hidden", flexShrink: 0 }}
        >
          <div style={{ padding: "8px 12px", borderBottom: "1px solid #1c1c1f" }}>
            <span style={{ fontSize: 10, color: "#3f3f46", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px" }}>Your pipeline at a glance</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)" }}>
            {stats.map(({ value, label, color }, i) => (
              <div key={label} style={{ padding: "14px 12px", textAlign: "center", borderRight: i < stats.length - 1 ? "1px solid #1a1a1f" : "none" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color, letterSpacing: "-1px", lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 10, color: "#52525b", marginTop: 4, lineHeight: 1.3 }}>{label}</div>
              </div>
            ))}
          </div>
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
          transition={{ delay: 0.55, duration: 0.4 }}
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
              Create your account
            </h1>
            <p style={{ fontSize: 14, color: "#71717a", lineHeight: 1.5 }}>
              Free forever. No credit card needed.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.3 }}
          >
            <RegisterForm />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #1c1c1f", textAlign: "center" }}
          >
            <p style={{ fontSize: 13, color: "#52525b" }}>
              Already have an account?{" "}
              <Link href="/login" style={{ color: "#60a5fa", fontWeight: 600, textDecoration: "none" }}>
                Sign in
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
