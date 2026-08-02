"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";
import { clsx } from "clsx";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastProps {
  type: ToastType;
  message: string;
  onClose?: () => void;
  className?: string;
}

export function Toast({ type, message, onClose, className }: ToastProps) {
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
    error: <XCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-indigo-400 shrink-0" />,
  };

  const bgStyles = {
    success: "bg-emerald-950/80 border-emerald-500/30 text-emerald-200",
    error: "bg-rose-950/80 border-rose-500/30 text-rose-200",
    warning: "bg-amber-950/80 border-amber-500/30 text-amber-200",
    info: "bg-indigo-950/80 border-indigo-500/30 text-indigo-200",
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={clsx(
          "flex items-center gap-3 p-4 rounded-xl border backdrop-blur-md shadow-lg text-sm",
          bgStyles[type],
          className
        )}
      >
        {icons[type]}
        <span className="flex-1 font-medium leading-relaxed">{message}</span>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
