"use client";

import React, { forwardRef } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, icon, className, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-medium text-zinc-300">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <div className="absolute left-3 text-zinc-400 pointer-events-none flex items-center justify-center">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={twMerge(
              clsx(
                "w-full bg-zinc-900/80 border text-zinc-100 placeholder-zinc-500 rounded-xl py-2.5 text-sm transition-all duration-200 outline-none focus:ring-2 focus:ring-indigo-500/50",
                icon ? "pl-10 pr-4" : "px-4",
                error
                  ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/50"
                  : "border-zinc-800 focus:border-indigo-500/80 hover:border-zinc-700",
                className
              )
            )}
            {...props}
          />
        </div>
        {error && <p className="text-xs font-medium text-rose-400 mt-1">{error}</p>}
        {helperText && !error && <p className="text-xs text-zinc-400 mt-1">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
