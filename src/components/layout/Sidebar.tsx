"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Trophy, Settings, User, Target } from "lucide-react";
import { clsx } from "clsx";

export function Sidebar() {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/leaderboards", label: "Leaderboards", icon: Trophy },
    { href: "/settings", label: "Preferences", icon: Settings },
    { href: "/profile", label: "My Profile", icon: User },
  ];

  return (
    <aside className="w-64 shrink-0 hidden md:block border-r border-zinc-800/80 bg-zinc-950/40 min-h-[calc(100vh-4rem)] p-4">
      <div className="space-y-1">
        <p className="px-3 text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
          Player System
        </p>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200",
                isActive
                  ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {link.label}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
