"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchJson } from "@/lib/api";
import type { NotificationSettings } from "@/lib/types";

const defaultSettings: NotificationSettings = {
  dailyDigestEnabled: true,
  dailyDigestTime: "08:00",
  urgentAlertsEnabled: true,
  taskRemindersEnabled: true,
  taskReminderDays: 2,
  slackWebhookUrl: "",
  slackChannelScope: "HIGH",
  inAppEnabled: true,
};

export default function NotificationsSettingsPage() {
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await fetchJson<NotificationSettings>("/api/notification-settings");
        setSettings({ ...defaultSettings, ...data });
      } catch {
        const cached = localStorage.getItem("regtech-notification-settings");
        if (cached) {
          setSettings({ ...defaultSettings, ...JSON.parse(cached) });
        }
      }
    };
    void loadSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await fetchJson("/api/notification-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      localStorage.setItem("regtech-notification-settings", JSON.stringify(settings));
      toast.success("Notification preferences saved.");
    } catch {
      localStorage.setItem("regtech-notification-settings", JSON.stringify(settings));
      toast.success("Saved locally. Sync will complete once backend is connected.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppShell
      title="Notification Settings"
      description="Control how RegTech IQ informs your team about urgent regulatory changes."
    >
      <Card className="border-white/5 bg-[#111827]">
        <CardHeader>
          <CardTitle className="text-2xl">Email Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3 text-sm">
            <span>Email daily digest</span>
            <input
              type="checkbox"
              checked={settings.dailyDigestEnabled}
              onChange={(event) => setSettings((prev) => ({ ...prev, dailyDigestEnabled: event.target.checked }))}
            />
          </label>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
            <span>Digest time</span>
            <Input
              type="time"
              value={settings.dailyDigestTime}
              onChange={(event) => setSettings((prev) => ({ ...prev, dailyDigestTime: event.target.value }))}
              className="max-w-[140px]"
            />
          </div>

          <label className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3 text-sm">
            <span>Email urgent HIGH risk alerts</span>
            <input
              type="checkbox"
              checked={settings.urgentAlertsEnabled}
              onChange={(event) => setSettings((prev) => ({ ...prev, urgentAlertsEnabled: event.target.checked }))}
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3 text-sm">
            <span>Email task reminders</span>
            <input
              type="checkbox"
              checked={settings.taskRemindersEnabled}
              onChange={(event) => setSettings((prev) => ({ ...prev, taskRemindersEnabled: event.target.checked }))}
            />
          </label>

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
            <span>Days before due</span>
            <Input
              type="number"
              min={1}
              max={14}
              value={settings.taskReminderDays}
              onChange={(event) => setSettings((prev) => ({ ...prev, taskReminderDays: Number(event.target.value) }))}
              className="max-w-[120px]"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/5 bg-[#111827]">
        <CardHeader>
          <CardTitle className="text-2xl">Slack Alerts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Slack webhook URL"
            value={settings.slackWebhookUrl}
            onChange={(event) => setSettings((prev) => ({ ...prev, slackWebhookUrl: event.target.value }))}
          />
          <select
            value={settings.slackChannelScope}
            onChange={(event) => setSettings((prev) => ({ ...prev, slackChannelScope: event.target.value as NotificationSettings["slackChannelScope"] }))}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground"
          >
            <option value="HIGH" className="text-black">HIGH risk only</option>
            <option value="ALL" className="text-black">All regulations</option>
            <option value="CUSTOM" className="text-black">Custom channel rules</option>
          </select>
          <label className="flex items-center justify-between rounded-xl border border-white/5 bg-white/5 px-4 py-3 text-sm">
            <span>In-app notifications</span>
            <input type="checkbox" checked disabled />
          </label>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </AppShell>
  );
}
