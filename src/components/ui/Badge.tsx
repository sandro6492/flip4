import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface BadgeProps {
  variant?: "success" | "warning" | "error" | "info" | "neutral" | "brand";
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

export function Badge({ variant = "neutral", children, className, icon }: BadgeProps) {
  const variants = {
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    error: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    info: "bg-sky-500/10 text-sky-400 border-sky-500/20",
    neutral: "bg-zinc-800/80 text-zinc-300 border-zinc-700/50",
    brand: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
  };

  return (
    <span
      className={twMerge(
        clsx(
          "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
          variants[variant],
          className
        )
      )}
    >
      {icon && <span className="text-current">{icon}</span>}
      {children}
    </span>
  );
}
