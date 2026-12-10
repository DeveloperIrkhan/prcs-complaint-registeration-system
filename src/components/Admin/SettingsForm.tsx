"use client";

import { saveAppSettingsAction } from "@/actions/settings";
import { complaintPriority } from "@/enums/complaintPriority";
import {
  DEFAULT_APP_SETTINGS,
  type AppSettings,
  type ComplaintTypeConfig,
  type SlaUnit
} from "@/lib/appSettings";
import { Plus, Trash2 } from "lucide-react";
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

const makeComplaintTypeId = (label: string) =>
  label
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

const SettingsForm = ({ initialSettings }: Props) => {
  const [settings, setSettings] = useState<AppSettings>({
    ...initialSettings,
    complaintTypes: initialSettings.complaintTypes ?? DEFAULT_APP_SETTINGS.complaintTypes
  });
  const [saving, setSaving] = useState(false);
  const [newTypeLabel, setNewTypeLabel] = useState("");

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

  const updateComplaintType = (
    index: number,
    patch: Partial<ComplaintTypeConfig>
  ) => {
    setSettings((prev) => ({
      ...prev,
      complaintTypes: prev.complaintTypes.map((item, i) =>
        i === index ? { ...item, ...patch } : item
      )
    }));
  };

  const addComplaintType = () => {
    const label = newTypeLabel.trim();
    if (!label) {
      toast.error("Enter a complaint type name.");
      return;
    }

    const baseId = makeComplaintTypeId(label);
    if (!baseId) {
      toast.error("Enter a valid complaint type name.");
      return;
    }

    const exists = settings.complaintTypes.some(
      (t) => t.label.toLowerCase() === label.toLowerCase() || t.id.toLowerCase() === baseId.toLowerCase()
    );
    if (exists) {
      toast.error("This complaint type already exists.");
      return;
    }

    setSettings((prev) => ({
      ...prev,
      complaintTypes: [...prev.complaintTypes, { id: baseId, label, enabled: true }]
    }));
    setNewTypeLabel("");
  };

  const removeComplaintType = (index: number) => {
    setSettings((prev) => ({
      ...prev,
      complaintTypes: prev.complaintTypes.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const labels = settings.complaintTypes.map((t) => t.label.trim().toLowerCase());
    if (settings.complaintTypes.some((t) => !t.label.trim())) {
      toast.error("Each complaint type must have a name.");
      return;
    }
    if (new Set(labels).size !== labels.length) {
      toast.error("Complaint type names must be unique.");
      return;
    }
    if (!settings.complaintTypes.some((t) => t.enabled)) {
      toast.error("Enable at least one complaint type.");
      return;
    }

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
          <h2 className="text-lg font-semibold text-green-800">Complaint types</h2>
          <p className="text-sm text-gray-500">
            Manage the complaint types users can select when registering a complaint. Disabled types stay saved but cannot be selected for new complaints.
          </p>
        </div>

        <div className="space-y-3">
          {settings.complaintTypes.map((type, index) => (
            <div
              key={`${type.id}-${index}`}
              className="flex flex-col gap-3 rounded-lg border border-gray-200 p-3 sm:flex-row sm:items-center"
            >
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-gray-500">Label</label>
                <input
                  type="text"
                  value={type.label}
                  onChange={(e) => updateComplaintType(index, { label: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                  placeholder="Complaint type name"
                />
                <p className="mt-1 text-[11px] text-gray-400">ID: {type.id}</p>
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-700 sm:pt-5">
                <input
                  type="checkbox"
                  checked={type.enabled}
                  onChange={(e) => updateComplaintType(index, { enabled: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-green-800 focus:ring-green-700"
                />
                Enabled
              </label>

              <button
                type="button"
                onClick={() => removeComplaintType(index)}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 sm:mt-5"
                aria-label={`Delete ${type.label || "complaint type"}`}
                title="Delete complaint type"
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          ))}

          {settings.complaintTypes.length === 0 && (
            <p className="rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
              No complaint types configured. Add at least one type so users can register complaints.
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={newTypeLabel}
            onChange={(e) => setNewTypeLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addComplaintType();
              }
            }}
            placeholder="New complaint type (e.g. CCTV)"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
          />
          <button
            type="button"
            onClick={addComplaintType}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900"
          >
            <Plus size={16} />
            Add type
          </button>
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
            description="Notify the complainant when a support staff/priority assignment is saved."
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
