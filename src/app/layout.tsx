import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Job Tracker",
  description: "Track your job applications in one place.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="h-full antialiased" suppressHydrationWarning>
        <Script id="theme-init" strategy="beforeInteractive">{`
          (function(){try{
            var t=localStorage.getItem('theme');
            var d=document.documentElement;
            if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){
              d.classList.add('dark');
            } else {
              d.classList.remove('dark');
            }
          }catch(e){}}())
        `}</Script>
        <ThemeProvider>
          <SessionProvider>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  color: "var(--text)",
                },
              }}
            />
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
