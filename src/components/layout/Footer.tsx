import React from "react";
import Link from "next/link";
import { Sparkles, Shield, Github, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-zinc-950/80 mt-auto text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-4 md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                F4
              </div>
              <span className="text-lg font-bold text-white tracking-wider">FLIP4</span>
            </Link>
            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
              Production-grade competitive gaming platform engineered for real-time multiplayer, automated matchmaking, ELO rankings, and high-performance gameplay.
            </p>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                All Systems Operational
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/" className="hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">Authentication</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider mb-4">Account</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/profile" className="hover:text-white transition-colors">Profile</Link>
              </li>
              <li>
                <Link href="/verify-email" className="hover:text-white transition-colors">Email Verification</Link>
              </li>
              <li>
                <Link href="/forgot-password" className="hover:text-white transition-colors">Password Reset</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} Flip4 Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Built with Next.js 15 & PostgreSQL</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
