"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { useTheme } from "@/components/layout/ThemeProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { updateProfile, updatePassword, deleteAllApplications } from "@/actions/settings";
import {
  User, Lock, Palette, Database,
  Sun, Moon, Download, Trash2, AlertTriangle, Check,
} from "lucide-react";

interface Props {
  user: { name: string; email: string; createdAt: string };
  appCount: number;
}

type Tab = "profile" | "security" | "appearance" | "data";

const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: "profile",    label: "Profile",    icon: User    },
  { id: "security",   label: "Security",   icon: Lock    },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "data",       label: "Data",       icon: Database },
];

// ── Field row ──
function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-4 py-5" style={{ borderBottom: "1px solid var(--border-sub)" }}>
      <div className="sm:w-48 shrink-0">
        <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{label}</p>
        {hint && <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--text-muted)" }}>{hint}</p>}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

// ── Profile tab ──
function ProfileTab({ user }: { user: Props["user"] }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const result = await updateProfile({ name, email });
    setSaving(false);
    if (!result.success) {
      toast.error(result.error);
    } else {
      toast.success("Profile updated");
      router.refresh();
    }
  }

  const initials = (name || email)[0]?.toUpperCase() ?? "?";
  const joined = new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div>
      {/* Avatar row */}
      <Row label="Photo" hint="Your profile initial is generated from your name.">
        <div className="flex items-center gap-4">
          <div
            className="h-16 w-16 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0"
            style={{ background: "var(--accent-sub)", color: "var(--accent)" }}
          >
            {initials}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{name || "—"}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Member since {joined}</p>
          </div>
        </div>
      </Row>

      {/* Name */}
      <Row label="Full Name" hint="Shown in the dashboard greeting.">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          maxLength={60}
        />
      </Row>

      {/* Email */}
      <Row label="Email Address" hint="Used to log in. Must be unique.">
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </Row>

      <div className="pt-5 flex justify-end">
        <Button onClick={save} loading={saving}>
          <Check className="h-3.5 w-3.5" />
          Save changes
        </Button>
      </div>
    </div>
  );
}

// ── Security tab ──
function SecurityTab() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const strength = next.length === 0 ? null : next.length < 8 ? "weak" : next.length < 12 ? "fair" : "strong";
  const strengthColor = strength === "weak" ? "#ef4444" : strength === "fair" ? "#f59e0b" : "#10b981";
  const strengthPct = strength === "weak" ? 33 : strength === "fair" ? 66 : 100;

  async function save() {
    if (!current || !next || !confirm) { toast.error("All fields are required."); return; }
    setSaving(true);
    const result = await updatePassword({ currentPassword: current, newPassword: next, confirmPassword: confirm });
    setSaving(false);
    if (!result.success) {
      toast.error(result.error);
    } else {
      toast.success("Password changed — please sign in again.");
      setCurrent(""); setNext(""); setConfirm("");
      setTimeout(() => signOut({ callbackUrl: "/login" }), 1500);
    }
  }

  return (
    <div>
      <Row label="Current Password" hint="Enter your existing password to verify it's you.">
        <Input
          type="password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
        />
      </Row>

      <Row label="New Password" hint="At least 8 characters. Longer is stronger.">
        <div className="space-y-2">
          <Input
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
          {strength && (
            <div>
              <div className="h-1 rounded-full overflow-hidden" style={{ background: "var(--bg-sub)" }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${strengthPct}%`, background: strengthColor }}
                />
              </div>
              <p className="text-xs mt-1 font-medium" style={{ color: strengthColor }}>
                {strength === "weak" ? "Too short" : strength === "fair" ? "Fair" : "Strong"}
              </p>
            </div>
          )}
        </div>
      </Row>

      <Row label="Confirm Password" hint="Re-enter your new password.">
        <div className="space-y-1">
          <Input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
          {confirm && next && confirm !== next && (
            <p className="text-xs" style={{ color: "#ef4444" }}>Passwords don&apos;t match</p>
          )}
          {confirm && next && confirm === next && (
            <p className="text-xs" style={{ color: "#10b981" }}>Passwords match</p>
          )}
        </div>
      </Row>

      <div className="pt-5 rounded-xl p-4 mt-2" style={{ background: "var(--bg-sub)", border: "1px solid var(--border)" }}>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          After saving, you will be signed out and redirected to the login page.
        </p>
      </div>

      <div className="pt-4 flex justify-end">
        <Button onClick={save} loading={saving}>
          <Lock className="h-3.5 w-3.5" />
          Change password
        </Button>
      </div>
    </div>
  );
}

// ── Appearance tab ──
function AppearanceTab() {
  const { theme, toggle } = useTheme();

  return (
    <div>
      <Row label="Theme" hint="Choose between light and dark mode. Saved in your browser.">
        <div className="grid grid-cols-2 gap-3">
          {(["light", "dark"] as const).map((t) => {
            const active = theme === t;
            return (
              <button
                key={t}
                onClick={() => { if (theme !== t) toggle(); }}
                className="relative rounded-xl p-4 text-left transition-all"
                style={{
                  background: active ? "var(--accent-sub)" : "var(--bg-sub)",
                  border: active ? "2px solid var(--accent)" : "2px solid var(--border)",
                }}
              >
                <div className="flex items-center gap-2.5 mb-3">
                  {t === "dark"
                    ? <Moon className="h-4 w-4" style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />
                    : <Sun className="h-4 w-4" style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />}
                  <span className="text-sm font-semibold capitalize" style={{ color: active ? "var(--accent)" : "var(--text)" }}>
                    {t}
                  </span>
                  {active && (
                    <span className="ml-auto flex h-4 w-4 items-center justify-center rounded-full" style={{ background: "var(--accent)" }}>
                      <Check className="h-2.5 w-2.5 text-white" />
                    </span>
                  )}
                </div>
                {/* Mini preview */}
                <div
                  className="rounded-lg p-2 space-y-1.5"
                  style={{ background: t === "dark" ? "#0c0c0e" : "#f1f1f1" }}
                >
                  <div className="h-1.5 rounded w-2/3" style={{ background: t === "dark" ? "#2e2e35" : "#d4d4d4" }} />
                  <div className="h-1.5 rounded w-1/2" style={{ background: t === "dark" ? "#2e2e35" : "#d4d4d4" }} />
                  <div className="h-2 rounded-md mt-2" style={{ background: t === "dark" ? "#1a1a1f" : "#ffffff" }} />
                </div>
              </button>
            );
          })}
        </div>
      </Row>
    </div>
  );
}

// ── Data tab ──
function DataTab({ appCount }: { appCount: number }) {
  const router = useRouter();
  const [deletePhase, setDeletePhase] = useState<"idle" | "confirm">("idle");
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (confirmText !== "DELETE") { toast.error('Type "DELETE" to confirm.'); return; }
    setDeleting(true);
    const result = await deleteAllApplications();
    setDeleting(false);
    if (result.success) {
      toast.success("All applications deleted.");
      setDeletePhase("idle");
      setConfirmText("");
      router.refresh();
    } else {
      toast.error("Something went wrong.");
    }
  }

  return (
    <div>
      {/* Stats */}
      <Row label="Your Data" hint="A snapshot of what's stored in your account.">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl p-4 text-center" style={{ background: "var(--bg-sub)" }}>
            <p className="text-2xl font-bold" style={{ color: "var(--text)" }}>{appCount}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Applications</p>
          </div>
          <div className="rounded-xl p-4 text-center" style={{ background: "var(--bg-sub)" }}>
            <p className="text-2xl font-bold" style={{ color: "var(--text)" }}>∞</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Storage</p>
          </div>
        </div>
      </Row>

      {/* Export */}
      <Row label="Export" hint="Download all your applications as a CSV file you can open in Excel or Sheets.">
        <Button variant="secondary" onClick={() => (window.location.href = "/api/export")}>
          <Download className="h-3.5 w-3.5" />
          Export to CSV
        </Button>
      </Row>

      {/* Danger zone */}
      <Row label="Danger Zone" hint="These actions are permanent and cannot be undone.">
        <div className="rounded-xl overflow-hidden" style={{ border: "1px solid #ef4444" }}>
          <div className="px-4 py-3.5 flex items-start justify-between gap-4" style={{ background: "rgba(239,68,68,0.05)" }}>
            <div>
              <p className="text-sm font-semibold" style={{ color: "#ef4444" }}>Delete all applications</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Permanently removes all {appCount} application{appCount !== 1 ? "s" : ""} and their history.
              </p>
            </div>
            {deletePhase === "idle" && (
              <Button variant="danger" size="sm" className="whitespace-nowrap shrink-0" onClick={() => setDeletePhase("confirm")}>
                <Trash2 className="h-3.5 w-3.5" />
                Delete all
              </Button>
            )}
          </div>

          {deletePhase === "confirm" && (
            <div className="px-4 py-4 space-y-3" style={{ borderTop: "1px solid rgba(239,68,68,0.3)" }}>
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "#f59e0b" }} />
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-sub)" }}>
                  This will permanently delete <strong style={{ color: "var(--text)" }}>all {appCount} applications</strong> and their activity history. Type <strong style={{ color: "#ef4444" }}>DELETE</strong> to confirm.
                </p>
              </div>
              <Input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="Type DELETE to confirm"
              />
              <div className="flex gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  loading={deleting}
                  onClick={handleDelete}
                  style={{ opacity: confirmText === "DELETE" ? 1 : 0.5 }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Confirm delete
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => { setDeletePhase("idle"); setConfirmText(""); }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </Row>
    </div>
  );
}

// ── Main ──
export function SettingsClient({ user, appCount }: Props) {
  const [tab, setTab] = useState<Tab>("profile");

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>Settings</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-sub)" }}>Manage your account and preferences.</p>
      </div>

      {/* Card */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-md)" }}>

        {/* Tab bar */}
        <div className="flex" style={{ borderBottom: "1px solid var(--border)" }}>
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className="relative flex items-center gap-2 px-5 py-4 text-sm font-semibold transition-colors flex-1 justify-center sm:flex-none sm:justify-start"
                style={{ color: active ? "var(--accent)" : "var(--text-muted)" }}
                onMouseEnter={(e) => { if (!active) e.currentTarget.style.color = "var(--text)"; }}
                onMouseLeave={(e) => { if (!active) e.currentTarget.style.color = "var(--text-muted)"; }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:block">{label}</span>
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t"
                    style={{ background: "var(--accent)" }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className="px-6 py-2">
          {tab === "profile"    && <ProfileTab user={user} />}
          {tab === "security"   && <SecurityTab />}
          {tab === "appearance" && <AppearanceTab />}
          {tab === "data"       && <DataTab appCount={appCount} />}
        </div>
      </div>
    </div>
  );
}
