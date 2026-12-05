"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Bluetooth, Cpu, Sparkles, BellRing, ArrowRight, ShieldCheck } from "lucide-react";

const FEATURES = [
  {
    icon: Sparkles,
    title: "Expressive OLED Eyes",
    desc: "Switch between Happy, Sad, Angry, and Sleep animations in real time on a crisp 0.96-inch display.",
  },
  {
    icon: Bluetooth,
    title: "Instant Web Bluetooth",
    desc: "Pair directly from your phone or laptop browser—no heavy native app installs required.",
  },
  {
    icon: BellRing,
    title: "Find My Keychain",
    desc: "Trigger an onboard piezo beep and flash alert with a single tap from your dashboard.",
  },
  {
    icon: ShieldCheck,
    title: "Cloud-Synced Preferences",
    desc: "Your brightness, Always-On Display, and favorite expression stay saved to your account.",
  },
];

const STEPS = [
  { step: "01", title: "Clip & Power On", desc: "Attach Kiku to your keys or bag and power on the ESP32-C3 core." },
  { step: "02", title: "Pair via Web BLE", desc: "Open your dashboard in Chrome or Edge and tap Connect to Device." },
  { step: "03", title: "Customize & Sync", desc: "Change faces, tune brightness, and persist settings to MongoDB." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-30 border-b border-white/10 bg-[#06070d]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight">
            <span className="inline-flex h-8 w-11 items-center justify-center rounded-lg border border-neon-cyan/40 bg-black shadow-neon">
              <span className="flex gap-1.5">
                <span className="h-2.5 w-1.5 rounded-sm bg-neon-cyan" />
                <span className="h-2.5 w-1.5 rounded-sm bg-neon-cyan" />
              </span>
            </span>
            <span className="bg-gradient-to-r from-white to-neon-cyan bg-clip-text text-transparent">
              Kiku
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-neon-cyan text-black hover:opacity-90 transition shadow-neon"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 pt-14 pb-16 md:pt-24 md:pb-24 grid md:grid-cols-2 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border border-neon-cyan/30 bg-neon-cyan/10 text-neon-cyan">
            <Cpu className="w-3.5 h-3.5" /> Powered by ESP32-C3 + Web Bluetooth
          </span>

          <h1 className="text-4xl sm:text-5xl font-bold leading-tight tracking-tight">
            A Tiny Keychain With{" "}
            <span className="bg-gradient-to-r from-neon-cyan via-sky-400 to-neon-magenta bg-clip-text text-transparent">
              Living Eyes
            </span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg max-w-xl">
            Meet Kiku—the smart animated IoT keychain that reacts to your mood, displays live alerts,
            and syncs effortlessly with your browser.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-neon-cyan to-sky-400 text-black font-semibold shadow-neon hover:scale-[1.02] transition"
            >
              Pre-order Now <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-white/15 bg-white/5 text-white font-medium hover:bg-white/10 transition"
            >
              Open Dashboard
            </Link>
          </div>
        </motion.div>

        {/* Animated Keychain Preview Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="relative flex justify-center"
        >
          <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-8 shadow-2xl flex flex-col items-center gap-6">
            <div className="w-48 h-28 rounded-2xl bg-black border-2 border-slate-700 shadow-neon flex flex-col items-center justify-center gap-3">
              <motion.div
                animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
                transition={{ repeat: Infinity, duration: 3.4, times: [0, 0.86, 0.9, 0.94, 1] }}
                className="flex gap-7"
              >
                <div className="w-7 h-9 rounded-md bg-neon-cyan shadow-[0_0_16px_#00f5d4]" />
                <div className="w-7 h-9 rounded-md bg-neon-cyan shadow-[0_0_16px_#00f5d4]" />
              </motion.div>
              <div className="w-8 h-1.5 rounded-full bg-neon-cyan/80" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-white">Desk Buddy Mode</p>
              <p className="text-xs text-slate-400 mt-1">Always-On Display • 300mAh LiPo • BLE 5.0</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10">Built for Makers &amp; Everyday Carry</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-md p-6 hover:border-neon-cyan/40 transition"
              >
                <Icon className="w-7 h-7 text-neon-cyan mb-4" />
                <h3 className="font-semibold text-base mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-5xl mx-auto px-4 py-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-2"
            >
              <span className="text-xs font-mono font-bold text-neon-magenta">{s.step}</span>
              <h3 className="font-semibold text-lg">{s.title}</h3>
              <p className="text-sm text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="mt-auto border-t border-white/10 py-8 text-center text-sm text-slate-400">
        <p>© {new Date().getFullYear()} Kiku Smart Keychain. Built with Next.js, Express &amp; Web Bluetooth.</p>
      </footer>
    </div>
  );
}
