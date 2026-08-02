"use client";

import React, { useEffect, useState } from "react";
import { Settings, Volume2, Moon, Sparkles, Shield, Globe, Save } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { usePlayerSettings } from "@/hooks/use-player-system";

export default function SettingsPage() {
  const { data: settings, isLoading, updateSettings, isUpdating } = usePlayerSettings();

  const [theme, setTheme] = useState("dark");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundVolume, setSoundVolume] = useState(80);
  const [animations, setAnimations] = useState(true);
  const [language, setLanguage] = useState("en");
  const [publicProfile, setPublicProfile] = useState(true);
  const [showOnLeaderboard, setShowOnLeaderboard] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setTheme(settings.theme || "dark");
      setSoundEnabled(settings.soundEnabled ?? true);
      setSoundVolume(settings.soundVolume ?? 80);
      setAnimations(settings.animations ?? true);
      setLanguage(settings.language || "en");
      setPublicProfile(settings.publicProfile ?? true);
      setShowOnLeaderboard(settings.showOnLeaderboard ?? true);
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    try {
      await updateSettings({
        theme,
        soundEnabled,
        soundVolume,
        animations,
        language,
        publicProfile,
        showOnLeaderboard,
      });
      setFeedback("Settings saved successfully!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update settings";
      setFeedback(msg);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 py-8">
        <div className="w-full h-64 rounded-2xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-2.5">
        <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Player Preferences</h1>
          <p className="text-xs text-zinc-400">Audio, animations, theme, and privacy settings</p>
        </div>
      </div>

      {feedback && (
        <Toast type="info" message={feedback} onClose={() => setFeedback(null)} />
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Audio & Sound */}
        <Card variant="glass" className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Volume2 className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Audio & Sound Effects</h3>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-zinc-200">Sound Effects</p>
              <p className="text-[11px] text-zinc-400">Enable in-game sound effects and interface cues</p>
            </div>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>

          {soundEnabled && (
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs text-zinc-300 font-semibold">
                <span>Master Volume</span>
                <span>{soundVolume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={soundVolume}
                onChange={(e) => setSoundVolume(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          )}
        </Card>

        {/* Visuals & Animations */}
        <Card variant="glass" className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white">Visual Effects</h3>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-zinc-200">Rich Animations</p>
              <p className="text-[11px] text-zinc-400">Enable smooth card transitions and motion effects</p>
            </div>
            <input
              type="checkbox"
              checked={animations}
              onChange={(e) => setAnimations(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
        </Card>

        {/* Privacy Settings */}
        <Card variant="glass" className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Shield className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Privacy & Visibility</h3>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-zinc-200">Public Player Profile</p>
              <p className="text-[11px] text-zinc-400">Allow other players to view your stats and achievements</p>
            </div>
            <input
              type="checkbox"
              checked={publicProfile}
              onChange={(e) => setPublicProfile(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-zinc-200">Leaderboard Listing</p>
              <p className="text-[11px] text-zinc-400">Display your rank on competitive global leaderboards</p>
            </div>
            <input
              type="checkbox"
              checked={showOnLeaderboard}
              onChange={(e) => setShowOnLeaderboard(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
            />
          </div>
        </Card>

        <Button type="submit" variant="primary" className="w-full" isLoading={isUpdating}>
          <Save className="w-4 h-4" /> Save Preferences
        </Button>
      </form>
    </div>
  );
}
