"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "./ThemeProvider";
import {
  Menu, X, LayoutDashboard, FileText, Clock,
  Calendar, BarChart2, Settings, LogOut, Sun, Moon, Briefcase,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Applications", href: "/applications", icon: FileText },
  { label: "Activity", href: "/activity", icon: Clock },
  { label: "Calendar", href: "/calendar", icon: Calendar },
  { label: "Analytics", href: "/analytics", icon: BarChart2 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { theme, toggle } = useTheme();

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  return (
    <div className="md:hidden">
      <header
        className="flex items-center justify-between px-4 py-3 sticky top-0 z-30"
        style={{
          background: "var(--sidebar-bg)",
          borderBottom: "1px solid var(--sidebar-border)",
        }}
      >
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600">
            <Briefcase className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold text-white">JobTracker</span>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-20 bg-black/50"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ x: -240, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -240, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed top-0 left-0 z-30 w-[220px] h-full flex flex-col"
              style={{ background: "var(--sidebar-bg)" }}
            >
              <div className="flex items-center gap-2 px-5 py-5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
                  <Briefcase className="h-4 w-4 text-white" />
                </div>
                <span className="text-sm font-semibold text-white">JobTracker</span>
              </div>
              <nav className="flex-1 px-3 space-y-0.5">
                {navItems.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors"
                    style={{
                      color: isActive(href) ? "#fafafa" : "#71717a",
                      background: isActive(href) ? "#27272a" : "transparent",
                    }}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="px-3 py-4 space-y-0.5" style={{ borderTop: "1px solid #27272a" }}>
                <button
                  onClick={toggle}
                  className="flex w-full items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {theme === "dark" ? "Light mode" : "Dark mode"}
                </button>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex w-full items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
