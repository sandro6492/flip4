"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface CardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  variant?: "default" | "glass" | "glow";
}

export function Card({ children, variant = "glass", className, ...props }: CardProps) {
  const baseStyles = "rounded-2xl p-6 transition-all duration-300";

  const variants = {
    default: "bg-zinc-900 border border-zinc-800 shadow-xl",
    glass: "glass-card shadow-2xl shadow-black/40",
    glow: "glass-card glow-effect shadow-2xl shadow-indigo-950/20",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={twMerge(clsx(baseStyles, variants[variant], className))}
      {...props}
    >
      {children}
    </motion.div>
  );
}
