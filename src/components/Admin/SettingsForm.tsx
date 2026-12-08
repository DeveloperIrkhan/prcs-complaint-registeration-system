"use client";

import { saveAppSettingsAction } from "@/actions/settings";
import { complaintPriority } from "@/enums/complaintPriority";
import {
  DEFAULT_APP_SETTINGS,
  type AppSettings,
  type SlaUnit
} from "@/lib/appSettings";
import React, { useState } from "react";
import { toast } from "react-toastify";

type Props = {
  initialSettings: AppSettings;
};

const priorities: Array<{
  key: complaintPriority;
  label: string;
  hint: string;
}> = [
  { key: complaintPriority.critical, label: "Critical", hint: "Highest urgency" },
  { key: complaintPriority.high, label: "High", hint: "Urgent" },
  { key: complaintPriority.medium, label: "Medium", hint: "Normal" },
  { key: complaintPriority.low, label: "Low", hint: "Can wait" }
];

const SettingsForm = ({ initialSettings }: Props) => {
  const [settings, setSettings] = useState<AppSettings>(initialSettings);
  const [saving, setSaving] = useState(false);

  const updateTarget = (
    priority: complaintPriority,
    patch: { value?: number; unit?: SlaUnit }
  ) => {
    setSettings((prev) => ({
      ...prev,
      sla: {
        ...prev.sla,
        targets: {
          ...prev.sla.targets,
          [priority]: {
            ...prev.sla.targets[priority],
            ...patch
          }
        }
      }
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const result = await saveAppSettingsAction(settings);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      setSettings(result.settings);
      toast.success(result.message);
    } catch {
      toast.error("Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-green-800">SLA time targets</h2>
          <p className="text-sm text-gray-500">
            Set the expected resolution time for each complaint priority. These targets are used in audit logs and SLA status.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {priorities.map((p) => {
            const target = settings.sla.targets[p.key];
            return (
              <div key={p.key} className="rounded-lg border border-gray-200 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">{p.label}</p>
                    <p className="text-xs text-gray-500">{p.hint}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={target.value}
                    onChange={(e) =>
                      updateTarget(p.key, { value: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                  />
                  <select
                    value={target.unit}
                    onChange={(e) => updateTarget(p.key, { unit: e.target.value as SlaUnit })}
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                  >
                    <option value="hours">Hours</option>
                    <option value="days">Days</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">At-risk warning threshold (%)</label>
            <input
              type="number"
              min={1}
              max={99}
              value={settings.sla.atRiskPercent}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  sla: { ...prev.sla, atRiskPercent: Number(e.target.value) }
                }))
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              Complaints are marked “At risk” when this percentage of SLA time has elapsed (default 75%).
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">SLA starts from</label>
            <select
              value={settings.sla.startPoint}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  sla: {
                    ...prev.sla,
                    startPoint: e.target.value as "registration" | "approval"
                  }
                }))
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
            >
              <option value="registration">Complaint registration time</option>
              <option value="approval">Admin approval time</option>
            </select>
            <p className="mt-1 text-xs text-gray-500">
              Controls when the SLA countdown begins.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-green-800">Notifications</h2>
          <p className="text-sm text-gray-500">
            Control which complaint emails are sent and which sender address is used.
          </p>
        </div>

        <div className="space-y-3">
          <ToggleRow
            label="New complaint registered"
            description="Send tracking email to the complainant after registration."
            checked={settings.notifications.notifyOnRegistered}
            onChange={(checked) =>
              setSettings((prev) => ({
                ...prev,
                notifications: { ...prev.notifications, notifyOnRegistered: checked }
              }))
            }
          />
          <ToggleRow
            label="Complaint approved or rejected"
            description="Notify the complainant when admin approves or rejects the complaint."
            checked={settings.notifications.notifyOnApprovedRejected}
            onChange={(checked) =>
              setSettings((prev) => ({
                ...prev,
                notifications: { ...prev.notifications, notifyOnApprovedRejected: checked }
              }))
            }
          />
          <ToggleRow
            label="Complaint assigned"
            description="Notify the complainant when a technician/priority assignment is saved."
            checked={settings.notifications.notifyOnAssigned}
            onChange={(checked) =>
              setSettings((prev) => ({
                ...prev,
                notifications: { ...prev.notifications, notifyOnAssigned: checked }
              }))
            }
          />
          <ToggleRow
            label="Complaint status changed"
            description="Notify the complainant when complaint status is updated."
            checked={settings.notifications.notifyOnStatusChanged}
            onChange={(checked) =>
              setSettings((prev) => ({
                ...prev,
                notifications: { ...prev.notifications, notifyOnStatusChanged: checked }
              }))
            }
          />
        </div>

        <div className="mt-5 max-w-xl">
          <label className="mb-1 block text-sm font-medium text-gray-700">Complaint notification sender email (From)</label>
          <input
            type="email"
            value={settings.notifications.complaintFromEmail}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                notifications: { ...prev.notifications, complaintFromEmail: e.target.value }
              }))
            }
            placeholder="mongo.db@ihra.gov.pk"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
          />
          <p className="mt-1 text-xs text-gray-500">
            Used as the From address for complaint notifications. SMTP credentials still come from environment variables.
          </p>
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save settings"}
        </button>
        <button
          type="button"
          onClick={() => setSettings(DEFAULT_APP_SETTINGS)}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Reset to defaults
        </button>
      </div>
    </form>
  );
};

function ToggleRow({
  label,
  description,
  checked,
  onChange
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-gray-200 px-4 py-3 hover:bg-gray-50">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-gray-300 text-green-800 focus:ring-green-700"
      />
    </label>
  );
}

export default SettingsForm;
