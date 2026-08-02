"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Loader2, Mail, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";
import { Toast } from "../ui/Toast";

export function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"loading" | "success" | "error" | "resend">("loading");
  const [message, setMessage] = useState<string>("");
  const [resendEmail, setResendEmail] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus("resend");
      setMessage("No verification token provided. Enter your email below to request a new verification link.");
      return;
    }

    async function verify() {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        const data = await res.json();

        if (res.ok && data.success) {
          setStatus("success");
          setMessage(data.message);
        } else {
          setStatus("error");
          setMessage(data.error || "Email verification failed.");
        }
      } catch (err) {
        setStatus("error");
        setMessage("An unexpected error occurred during email verification.");
      }
    }

    verify();
  }, [token]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsResending(true);
    setResendFeedback(null);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resendEmail }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setResendFeedback(data.message);
      } else {
        setResendFeedback(data.error || "Failed to resend verification email.");
      }
    } catch (err) {
      setResendFeedback("Network error. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Card variant="glass" className="w-full max-w-md mx-auto text-center py-8">
      {status === "loading" && (
        <div className="py-6 space-y-4">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mx-auto" />
          <h2 className="text-xl font-bold text-white">Verifying Email...</h2>
          <p className="text-xs text-zinc-400">Please wait while we validate your email token.</p>
        </div>
      )}

      {status === "success" && (
        <div className="py-4 space-y-4">
          <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto border border-emerald-500/30">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Email Verified!</h2>
          <p className="text-xs text-zinc-300 px-4">{message}</p>
          <div className="pt-4">
            <Link href="/login">
              <Button variant="primary" className="w-full">
                Sign In to Account
              </Button>
            </Link>
          </div>
        </div>
      )}

      {(status === "error" || status === "resend") && (
        <div className="py-4 space-y-4 text-left">
          <div className="text-center">
            <div className="w-12 h-12 bg-amber-500/20 text-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-amber-500/30">
              <Mail className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">
              {status === "error" ? "Verification Failed" : "Resend Verification"}
            </h2>
            <p className="text-xs text-zinc-400">{message}</p>
          </div>

          {resendFeedback && (
            <Toast type="info" message={resendFeedback} onClose={() => setResendFeedback(null)} />
          )}

          <form onSubmit={handleResend} className="space-y-4 pt-2">
            <Input
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              value={resendEmail}
              onChange={(e) => setResendEmail(e.target.value)}
              icon={<Mail className="w-4 h-4" />}
              required
            />

            <Button type="submit" variant="primary" className="w-full" isLoading={isResending}>
              <RefreshCw className="w-4 h-4" />
              Resend Verification Link
            </Button>
          </form>

          <div className="text-center pt-4 border-t border-zinc-800">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </div>
        </div>
      )}
    </Card>
  );
}
