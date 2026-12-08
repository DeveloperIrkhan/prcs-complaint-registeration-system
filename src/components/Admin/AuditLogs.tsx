"use client";

import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintPriority } from "@/enums/complaintPriority";
import { complaintStatus } from "@/enums/complaintStatus";
import { IComplaint } from "@/interfaces/interfaces";
import type { TeamMember } from "@/lib/types";
import { DEFAULT_APP_SETTINGS, type AppSettings } from "@/lib/appSettings";
import { formatDuration, getSlaState, getSlaTarget } from "@/lib/sla";
import { Search } from "lucide-react";
import React, { useMemo, useState } from "react";

type Props = {
  complaints: IComplaint[];
  members: TeamMember[];
  settings?: AppSettings;
};

type Period = "all" | "today" | "month" | "year" | "custom";

const priorityStyles: Record<string, string> = {
  [complaintPriority.low]: "bg-green-100 text-green-800",
  [complaintPriority.medium]: "bg-pink-100 text-pink-800",
  [complaintPriority.high]: "bg-amber-100 text-amber-800",
  [complaintPriority.critical]: "bg-red-100 text-red-800"
};

const statusStyles: Record<string, string> = {
  [complaintStatus.pending]: "bg-blue-100 text-blue-800",
  [complaintStatus.incomplete]: "bg-gray-100 text-gray-700",
  [complaintStatus.in_progress]: "bg-amber-100 text-amber-800",
  [complaintStatus.resolved]: "bg-green-100 text-green-800",
  [complaintStatus.closed]: "bg-green-100 text-green-800"
};

const approvalStyles: Record<string, string> = {
  [complaintApprovalStatus.pending]: "bg-blue-100 text-blue-800",
  [complaintApprovalStatus.approved]: "bg-green-100 text-green-800",
  [complaintApprovalStatus.rejected]: "bg-red-100 text-red-800"
};

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth() {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfYear() {
  const d = new Date();
  d.setMonth(0, 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

function inPeriod(dateValue: string | Date, period: Period, from: string, to: string) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return false;

  if (period === "all") return true;
  if (period === "today") return date >= startOfToday();
  if (period === "month") return date >= startOfMonth();
  if (period === "year") return date >= startOfYear();

  if (period === "custom") {
    if (from) {
      const start = new Date(from);
      start.setHours(0, 0, 0, 0);
      if (date < start) return false;
    }
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      if (date > end) return false;
    }
    return true;
  }

  return true;
}

function formatDate(value?: string | Date | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

function shortId(id: string) {
  if (id.length <= 10) return id;
  return `${id.slice(0, 6)}…${id.slice(-4)}`;
}

function formatSlaTarget(priority?: complaintPriority | null, settings: AppSettings = DEFAULT_APP_SETTINGS) {
  const target = getSlaTarget(priority, settings);
  const unit = target.unit === "days" ? "day" : "hour";
  return `${target.value} ${unit}${target.value === 1 ? "" : "s"}`;
}

const slaBadge: Record<string, string> = {
  met: "bg-green-100 text-green-800",
  breached: "bg-red-100 text-red-800",
  on_track: "bg-blue-100 text-blue-800",
  at_risk: "bg-amber-100 text-amber-800",
  not_applicable: "bg-gray-100 text-gray-600"
};

const slaLabel: Record<string, string> = {
  met: "Met",
  breached: "Breached",
  on_track: "On track",
  at_risk: "At risk",
  not_applicable: "N/A"
};

const AuditLogs = ({ complaints, members, settings = DEFAULT_APP_SETTINGS }: Props) => {
  const [period, setPeriod] = useState<Period>("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [query, setQuery] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const memberNames = useMemo(() => {
    return members.reduce<Record<string, string>>((acc, m) => {
      acc[m._id] = m.name;
      return acc;
    }, {});
  }, [members]);

  const now = new Date();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return complaints
      .filter((c) => inPeriod(c.registrationTime, period, from, to))
      .filter((c) => (approvalFilter === "all" ? true : (c.approvalStatus ?? "pending") === approvalFilter))
      .filter((c) => (statusFilter === "all" ? true : c.complaintStatus === statusFilter))
      .filter((c) => {
        if (!q) return true;
        const tech = c.assignedTo ? memberNames[c.assignedTo] ?? "" : "";
        return [
          c._id,
          c.name,
          c.email,
          c.department,
          c.complaintType,
          c.complaintStatus,
          c.approvalStatus,
          c.priority,
          c.rejectionReason,
          tech
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      })
      .sort(
        (a, b) =>
          new Date(b.registrationTime).getTime() - new Date(a.registrationTime).getTime()
      );
  }, [complaints, period, from, to, query, approvalFilter, statusFilter, memberNames]);

  const stats = useMemo(() => {
    const total = filtered.length;
    const pendingApproval = filtered.filter((c) => (c.approvalStatus ?? "pending") === "pending").length;
    const approved = filtered.filter((c) => c.approvalStatus === "approved").length;
    const rejected = filtered.filter((c) => c.approvalStatus === "rejected").length;
    const inProgress = filtered.filter((c) => c.complaintStatus === "in_progress").length;
    const resolved = filtered.filter((c) => c.complaintStatus === "resolved" || c.complaintStatus === "closed").length;
    const entertained = approved; // approved = accepted/entertained for action

    let slaMet = 0;
    let slaBreached = 0;
    let slaOnTrack = 0;
    let slaAtRisk = 0;

    for (const c of filtered) {
      const sla = getSlaState({
        registrationTime: c.registrationTime,
        priority: c.priority,
        approvalStatus: c.approvalStatus,
        complaintStatus: c.complaintStatus,
        completionTime: c.completionTime,
        reviewedAt: c.reviewedAt,
        now,
        settings
      });
      if (sla.state === "met") slaMet++;
      if (sla.state === "breached") slaBreached++;
      if (sla.state === "on_track") slaOnTrack++;
      if (sla.state === "at_risk") slaAtRisk++;
    }

    return { total, pendingApproval, approved, rejected, inProgress, resolved, entertained, slaMet, slaBreached, slaOnTrack, slaAtRisk };
  }, [filtered, now, settings]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Period</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as Period)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
            >
              <option value="today">Today</option>
              <option value="month">This month</option>
              <option value="year">This year</option>
              <option value="all">All time</option>
              <option value="custom">Custom range</option>
            </select>
          </div>

          {period === "custom" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">From</label>
                <input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">To</label>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Approval</label>
            <select
              value={approvalFilter}
              onChange={(e) => setApprovalFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
            >
              <option value="all">All</option>
              {Object.values(complaintStatus).map((s) => (
                <option key={s} value={s}>{s.replace("_", " ")}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, technician, ID..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Complaints received" value={stats.total} tone="gray" />
        <StatCard label="Pending approval" value={stats.pendingApproval} tone="blue" />
        <StatCard label="Approved (entertained)" value={stats.entertained} tone="green" />
        <StatCard label="Rejected" value={stats.rejected} tone="red" />
        <StatCard label="Resolved / closed" value={stats.resolved} tone="green" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="In progress" value={stats.inProgress} tone="amber" />
        <StatCard label="SLA met" value={stats.slaMet} tone="green" />
        <StatCard label="SLA breached / overdue" value={stats.slaBreached} tone="red" />
        <StatCard label="On track / at risk" value={`${stats.slaOnTrack} / ${stats.slaAtRisk}`} tone="blue" />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-xs text-gray-500">
          SLA targets: Critical = {formatSlaTarget(complaintPriority.critical, settings)}, High = {formatSlaTarget(complaintPriority.high, settings)}, Medium = {formatSlaTarget(complaintPriority.medium, settings)}, Low = {formatSlaTarget(complaintPriority.low, settings)}. At-risk threshold: {settings.sla.atRiskPercent}%. Clock starts from {settings.sla.startPoint === "approval" ? "approval time" : "registration time"}. Total time is measured from that start point to completion (or to now for open complaints).
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["Complaint", "Registered", "Approval", "Reviewed / Reason", "Technician", "Priority / SLA", "Status", "Completed", "Total time", "SLA result"].map((h) => (
                  <th key={h} className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-sm text-gray-500">
                    No complaints found for the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const approval = c.approvalStatus ?? "pending";
                  const technician = c.assignedTo ? memberNames[c.assignedTo] ?? "Unassigned" : "Unassigned";
                  const sla = getSlaState({
                    registrationTime: c.registrationTime,
                    priority: c.priority,
                    approvalStatus: c.approvalStatus,
                    complaintStatus: c.complaintStatus,
                    completionTime: c.completionTime,
                    reviewedAt: c.reviewedAt,
                    now,
                    settings
                  });

                  return (
                    <tr key={c._id} className="align-top hover:bg-green-50/40">
                      <td className="px-3 py-3">
                        <p className="font-medium text-gray-800">{c.name}</p>
                        <p className="text-xs text-gray-500">{c.complaintType}</p>
                        <p className="font-mono text-[11px] text-gray-400" title={c._id}>{shortId(c._id)}</p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-gray-600">{formatDate(c.registrationTime)}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex rounded px-2 py-1 text-xs font-semibold capitalize ${approvalStyles[approval] ?? "bg-gray-100 text-gray-700"}`}>
                          {approval}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-gray-600">
                        <p className="whitespace-nowrap text-xs">{formatDate(c.reviewedAt)}</p>
                        {approval === "rejected" && (
                          <p className="mt-1 max-w-[220px] text-xs text-red-700">
                            {c.rejectionReason?.trim() || "No reason provided"}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3 text-gray-700">{technician}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex rounded px-2 py-1 text-xs font-semibold capitalize ${priorityStyles[c.priority ?? ""] ?? "bg-gray-100 text-gray-700"}`}>
                          {c.priority ?? "—"}
                        </span>
                        <p className="mt-1 text-xs text-gray-500">
                          Target: {formatSlaTarget(c.priority, settings)}
                        </p>
                        {sla.dueAt && (
                          <p className="text-[11px] text-gray-400">Due: {formatDate(sla.dueAt)}</p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex rounded px-2 py-1 text-xs font-medium capitalize ${statusStyles[c.complaintStatus ?? ""] ?? "bg-gray-100 text-gray-700"}`}>
                          {c.complaintStatus?.replace("_", " ") ?? "—"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-gray-600">{formatDate(c.completionTime)}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-gray-700">
                        {formatDuration(sla.elapsedMs)}
                        {sla.remainingMs !== null && sla.state !== "met" && sla.state !== "breached" && (
                          <p className="text-[11px] text-gray-400">Left: {formatDuration(Math.max(0, sla.remainingMs))}</p>
                        )}
                        {sla.remainingMs !== null && sla.state === "breached" && (
                          <p className="text-[11px] text-red-600">Over by: {formatDuration(Math.abs(sla.remainingMs))}</p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex rounded px-2 py-1 text-xs font-semibold ${slaBadge[sla.state]}`}>
                          {slaLabel[sla.state]}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-gray-100 px-4 py-3 text-xs text-gray-500">
          Showing {filtered.length} of {complaints.length} complaints.
        </div>
      </div>
    </div>
  );
};

function StatCard({
  label,
  value,
  tone
}: {
  label: string;
  value: number | string;
  tone: "gray" | "blue" | "green" | "red" | "amber";
}) {
  const tones: Record<string, string> = {
    gray: "border-gray-200 bg-white text-gray-900",
    blue: "border-blue-200 bg-blue-50 text-blue-900",
    green: "border-green-200 bg-green-50 text-green-900",
    red: "border-red-200 bg-red-50 text-red-900",
    amber: "border-amber-200 bg-amber-50 text-amber-900"
  };

  return (
    <div className={`rounded-xl border p-4 shadow-sm ${tones[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}

export default AuditLogs;
