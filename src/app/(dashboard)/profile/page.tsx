"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { User, Mail, Shield, Trophy, Save, CheckCircle2, Calendar } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Toast } from "@/components/ui/Toast";

export default function ProfilePage() {
  const { data: session, update } = useSession();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/user/profile");
        const data = await res.json();
        if (res.ok && data.success) {
          setName(data.data.name || "");
          setBio(data.data.bio || "");
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setIsFetching(false);
      }
    }

    loadProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setFeedback({ type: "error", message: data.error || "Failed to update profile." });
      } else {
        setFeedback({ type: "success", message: "Profile updated successfully!" });
        // Update NextAuth session
        await update({ name });
      }
    } catch (err) {
      setFeedback({ type: "error", message: "An unexpected network error occurred." });
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 py-8">
        <div className="w-full h-48 rounded-2xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Player Profile</h1>
        <p className="text-xs text-zinc-400 mt-1">Manage your public display name and account details</p>
      </div>

      {feedback && (
        <Toast
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {/* Account Info Summary */}
      <Card variant="glass" className="p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center text-2xl font-black uppercase">
            {name ? name[0] : session?.user?.email ? session.user.email[0] : "P"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">{name || "Player"}</h2>
              <Badge variant="brand">{session?.user?.role || "USER"}</Badge>
            </div>
            <p className="text-xs text-zinc-400 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-zinc-500" />
              {session?.user?.email}
            </p>
            <div className="flex items-center gap-2 pt-1">
              {session?.user?.emailVerified ? (
                <Badge variant="success" icon={<CheckCircle2 className="w-3 h-3" />}>
                  Verified Account
                </Badge>
              ) : (
                <Badge variant="warning">Unverified</Badge>
              )}
              <Badge variant="info" icon={<Trophy className="w-3 h-3" />}>
                ELO: {session?.user?.eloRating || 1200}
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Edit Profile Form */}
      <Card variant="glass" className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Display Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            icon={<User className="w-4 h-4" />}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-300">Player Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other players about your gaming style..."
              className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500/80 rounded-xl p-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              maxLength={200}
            />
            <p className="text-[11px] text-zinc-500 text-right">{bio.length}/200 characters</p>
          </div>

          <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
            <Save className="w-4 h-4" />
            Save Profile Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
