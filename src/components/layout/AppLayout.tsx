import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <MobileNav />
        <main
          className="flex-1 overflow-y-auto"
          style={{ background: "var(--bg-sub)" }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
