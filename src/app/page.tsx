"use client";

import { useEffect } from "react";
import { theme } from "@/theme/theme";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDarkMode } from "@/components/DarkModeProvider";
import toast, { Toaster } from "react-hot-toast";

export default function Home() {
  const { darkMode, toggleDarkMode } = useDarkMode();
  useEffect(() => {
    document.body.style.fontFamily = theme.font.family;
  }, []);
  const colors = darkMode ? theme.dark : theme.colors;
  return (
    <>
      <Toaster position="top-right" />
      <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 bg-background text-foreground`}
      style={{ background: `linear-gradient(180deg, ${colors.background} 0%, #e8f5ec 100%)` }}
    >
      <header className="w-full px-6 py-4 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-border/30 sticky top-0 z-50">
        <span style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg shadow-primary/20">
            <span className="text-lg font-bold text-white">A</span>
          </div>
          <span style={{ fontSize: theme.font.size.xl, fontWeight: theme.font.weight.bold, color: theme.colors.primary, margin: 0, letterSpacing: "-0.5px", fontFamily: "Inter, sans-serif" }}>
            Appointify
          </span>
        </span>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            aria-label="Toggle dark mode"
            onClick={toggleDarkMode}
            className="w-10 h-10 rounded-full bg-muted hover:bg-muted/80 border border-border/50 p-0 flex items-center justify-center"
          >
            {darkMode ? "🌙" : "☀️"}
          </Button>
        </div>
      </header>
      <main className="flex-1 w-full flex flex-col items-center justify-center px-4 py-16 md:py-24">
        <section className="w-full max-w-4xl mx-auto flex flex-col items-center text-center gap-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            Now with instant booking
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-2 font-sans tracking-tight leading-tight">
            Effortless Appointments<br className="hidden md:block" />
            <span className="text-primary">for Everyone</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-4 max-w-2xl">
            Connect doctors, clinics, and patients in one seamless platform. Schedule, manage, and track appointments with ease.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <a href="/auth/register">
              <Button className="w-full sm:w-auto font-semibold text-md px-8 py-6 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">Get Started</Button>
            </a>
            <a href="/auth/login">
              <Button className="w-full sm:w-auto font-semibold text-md px-8 py-6 rounded-xl bg-muted text-foreground hover:bg-muted/80 border border-border/50">Login</Button>
            </a>
          </div>
        </section>
        
        <section className="w-full max-w-3xl mx-auto mt-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6 bg-white/80 backdrop-blur-sm border border-border/30 rounded-2xl shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-2xl">⚡</div>
              <h3 className="font-semibold text-lg mb-2">Instant Booking</h3>
              <p className="text-sm text-muted-foreground">Book appointments in seconds with our streamlined process</p>
            </Card>
            <Card className="p-6 bg-white/80 backdrop-blur-sm border border-border/30 rounded-2xl shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-2xl">🔔</div>
              <h3 className="font-semibold text-lg mb-2">Smart Reminders</h3>
              <p className="text-sm text-muted-foreground">Never miss an appointment with automatic notifications</p>
            </Card>
            <Card className="p-6 bg-white/80 backdrop-blur-sm border border-border/30 rounded-2xl shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-2xl">📊</div>
              <h3 className="font-semibold text-lg mb-2">Easy Management</h3>
              <p className="text-sm text-muted-foreground">Powerful tools for clinics to manage their schedule</p>
            </Card>
          </div>
        </section>
      </main>
      <footer
        style={{
          width: "100%",
          padding: theme.spacing.md,
          textAlign: "center",
          background: colors.surface,
          borderTop: `1px solid ${colors.border}`,
          fontSize: theme.font.size.sm,
          color: colors.text,
        }}
      >
        &copy; {new Date().getFullYear()} Appointify. All rights reserved.
      </footer>
    </div>
    </>
  );
}
