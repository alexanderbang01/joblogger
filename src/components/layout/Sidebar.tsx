"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useTheme } from "./ThemeProvider";
import {
  LayoutDashboard,
  FileText,
  Clock,
  Calendar,
  BarChart2,
  Bell,
  Settings,
  LogOut,
  Sun,
  Moon,
  Briefcase,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Applications", href: "/applications", icon: FileText },
  { label: "Activity", href: "/activity", icon: Clock },
  { label: "Calendar", href: "/calendar", icon: Calendar },
  { label: "Analytics", href: "/analytics", icon: BarChart2 },
];

const bottomItems = [
  { label: "Reminders", href: "/reminders", icon: Bell },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  return (
    <aside
      className="hidden md:flex flex-col w-[220px] shrink-0 h-full"
      style={{
        background: "var(--sidebar-bg)",
        borderRight: "1px solid var(--sidebar-border)",
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
          <Briefcase className="h-4 w-4 text-white" />
        </div>
        <span className="text-sm font-semibold" style={{ color: "var(--sidebar-text-active)" }}>
          JobTracker
        </span>
      </div>

      {/* Main nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-150"
            style={{
              color: isActive(href) ? "var(--sidebar-text-active)" : "var(--sidebar-text)",
              background: isActive(href) ? "var(--sidebar-active)" : "transparent",
            }}
            onMouseEnter={(e) => {
              if (!isActive(href)) {
                e.currentTarget.style.background = "var(--sidebar-hover)";
                e.currentTarget.style.color = "var(--sidebar-text-active)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive(href)) {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "var(--sidebar-text)";
              }
            }}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="px-3 py-3 space-y-0.5" style={{ borderTop: "1px solid var(--sidebar-border)" }}>
        {bottomItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-150"
            style={{
              color: isActive(href) ? "var(--sidebar-text-active)" : "var(--sidebar-text)",
              background: isActive(href) ? "var(--sidebar-active)" : "transparent",
            }}
            onMouseEnter={(e) => {
              if (!isActive(href)) {
                e.currentTarget.style.background = "var(--sidebar-hover)";
                e.currentTarget.style.color = "var(--sidebar-text-active)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive(href)) {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "var(--sidebar-text)";
              }
            }}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}

        {/* Theme toggle */}
        <button
          onClick={toggle}
          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-150"
          style={{ color: "var(--sidebar-text)" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--sidebar-hover)";
            e.currentTarget.style.color = "var(--sidebar-text-active)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--sidebar-text)";
          }}
        >
          {theme === "dark" ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>

        {/* Sign out */}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-150"
          style={{ color: "var(--sidebar-text)" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--sidebar-hover)";
            e.currentTarget.style.color = "#ef4444";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--sidebar-text)";
          }}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
