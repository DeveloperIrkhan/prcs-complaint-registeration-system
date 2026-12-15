"use client";

import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintPriority } from "@/enums/complaintPriority";
import { complaintStatus } from "@/enums/complaintStatus";
import { IComplaint, IMessages } from "@/interfaces/interfaces";
import type { TeamMember } from "@/lib/types";
import { DEFAULT_APP_SETTINGS, type AppSettings } from "@/lib/appSettings";
import { formatDuration, getSlaState, getSlaTarget } from "@/lib/sla";
import { Eye, Printer, Search, X } from "lucide-react";
import React, { useMemo, useState } from "react";

type Props = {
  complaints: IComplaint[];
  members: TeamMember[];
  settings?: AppSettings;
  conversations?: Record<string, IMessages | null>;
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

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function senderLabel(sender?: string) {
  if (sender === "isAdmin" || sender === "admin") return "Admin";
  if (sender === "isTechnician" || sender === "technician") return "Support Staff";
  return sender || "Unknown";
}

function buildSteps(complaint: IComplaint, technicianName: string) {
  const steps: { title: string; detail: string; time?: string | null }[] = [];
  steps.push({
    title: "Complaint registered",
    detail: `Complaint submitted by ${complaint.name} (${complaint.department}).`,
    time: complaint.registrationTime
  });

  const approval = complaint.approvalStatus ?? "pending";
  if (approval === "approved") {
    steps.push({
      title: "Complaint approved",
      detail: "Complaint was reviewed and approved by admin.",
      time: complaint.reviewedAt
    });
  } else if (approval === "rejected") {
    steps.push({
      title: "Complaint rejected",
      detail: complaint.rejectionReason?.trim()
        ? `Reason: ${complaint.rejectionReason}`
        : "Complaint was rejected by admin.",
      time: complaint.reviewedAt
    });
  } else {
    steps.push({
      title: "Approval pending",
      detail: "Complaint is waiting for admin review.",
      time: null
    });
  }

  if (complaint.assignedTo) {
    steps.push({
      title: "Assigned to support staff",
      detail: `Assigned to ${technicianName}${complaint.priority ? ` with ${complaint.priority} priority.` : "."}`,
      time: complaint.updatedAt
    });
  }

  if (complaint.complaintStatus) {
    steps.push({
      title: "Current status",
      detail: `Status is ${complaint.complaintStatus.replace("_", " ")}.`,
      time: complaint.updatedAt
    });
  }

  if (complaint.completionTime) {
    steps.push({
      title: "Complaint completed",
      detail: "Complaint was resolved/closed.",
      time: complaint.completionTime
    });
  }

  return steps;
}

const AuditLogs = ({ complaints, members, settings = DEFAULT_APP_SETTINGS, conversations = {} }: Props) => {
  const [period, setPeriod] = useState<Period>("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [query, setQuery] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<IComplaint | null>(null);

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
    const entertained = approved;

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

  const getTechName = (complaint: IComplaint) =>
    complaint.assignedTo ? memberNames[complaint.assignedTo] ?? "Unassigned" : "Unassigned";

  const handlePrint = (complaint: IComplaint) => {
    const technician = getTechName(complaint);
    const approval = complaint.approvalStatus ?? "pending";
    const sla = getSlaState({
      registrationTime: complaint.registrationTime,
      priority: complaint.priority,
      approvalStatus: complaint.approvalStatus,
      complaintStatus: complaint.complaintStatus,
      completionTime: complaint.completionTime,
      reviewedAt: complaint.reviewedAt,
      now: new Date(),
      settings
    });
    const conversation = conversations[complaint._id];
    const messages = conversation?.complaintMessage ?? [];
    const steps = buildSteps(complaint, technician);
    const logoUrl = `${window.location.origin}/assets/logo.png`;
    const generatedAt = new Date().toLocaleString();

    const commentsHtml = messages.length
      ? messages
          .map((m) => {
            const who = senderLabel(m.sender);
            const when = m.createdAt ? formatDate(m.createdAt) : "—";
            return `<tr>
              <td style="padding:8px;border:1px solid #d7e2d8;width:18%;font-weight:600;">${escapeHtml(who)}</td>
              <td style="padding:8px;border:1px solid #d7e2d8;">${escapeHtml(m.message || "")}</td>
              <td style="padding:8px;border:1px solid #d7e2d8;width:24%;white-space:nowrap;">${escapeHtml(when)}</td>
            </tr>`;
          })
          .join("")
      : `<tr><td colspan="3" style="padding:10px;border:1px solid #d7e2d8;color:#666;">No comments between admin and support staff.</td></tr>`;

    const stepsHtml = steps
      .map(
        (s, i) => `<tr>
          <td style="padding:8px;border:1px solid #d7e2d8;width:6%;text-align:center;">${i + 1}</td>
          <td style="padding:8px;border:1px solid #d7e2d8;width:24%;font-weight:600;">${escapeHtml(s.title)}</td>
          <td style="padding:8px;border:1px solid #d7e2d8;">${escapeHtml(s.detail)}</td>
          <td style="padding:8px;border:1px solid #d7e2d8;width:24%;white-space:nowrap;">${escapeHtml(formatDate(s.time))}</td>
        </tr>`
      )
      .join("");

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Complaint Report - ${escapeHtml(complaint._id)}</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; color: #1f2937; margin: 0; font-size: 11px; line-height: 1.35; }
    .header { display: flex; align-items: center; gap: 14px; border-bottom: 2px solid #166534; padding-bottom: 10px; margin-bottom: 10px; }
    .logo { width: 58px; height: 58px; object-fit: contain; }
    .org { color: #166534; font-size: 16px; font-weight: 700; margin: 0; }
    .sub { margin: 2px 0 0; color: #4b5563; font-size: 11px; }
    .report-title { margin: 10px 0 6px; font-size: 14px; font-weight: 700; color: #111827; text-transform: uppercase; letter-spacing: .4px; }
    .meta { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 10px; color: #4b5563; font-size: 10px; }
    .section { margin-top: 10px; }
    .section h2 { margin: 0 0 6px; font-size: 12px; color: #166534; border-left: 4px solid #166534; padding-left: 8px; }
    table { width: 100%; border-collapse: collapse; }
    .details td { padding: 6px 8px; border: 1px solid #d7e2d8; vertical-align: top; }
    .label { width: 22%; background: #f3f7f4; font-weight: 700; color: #374151; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; background: #eef2f7; }
    .footer { margin-top: 10px; padding-top: 8px; border-top: 1px solid #d7e2d8; font-size: 9px; color: #6b7280; display: flex; justify-content: space-between; gap: 10px; }
    .small { font-size: 10px; color: #4b5563; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="header">
    <img src="${logoUrl}" class="logo" alt="IHRA Logo" />
    <div>
      <p class="org">Islamabad Healthcare Regulatory Authority (IHRA)</p>
      <p class="sub">IT Support Management System — Complaint Report</p>
      <p class="sub">Islamabad, Pakistan</p>
    </div>
  </div>

  <div class="meta">
    <div><strong>Report generated:</strong> ${escapeHtml(generatedAt)}</div>
    <div><strong>Complaint ID:</strong> ${escapeHtml(complaint._id)}</div>
  </div>

  <div class="section">
    <h2>Complaint Details</h2>
    <table class="details">
      <tr><td class="label">Complainant Name</td><td>${escapeHtml(complaint.name)}</td><td class="label">Email</td><td>${escapeHtml(complaint.email || "—")}</td></tr>
      <tr><td class="label">Phone</td><td>${escapeHtml(complaint.phone || "—")}</td><td class="label">Department</td><td>${escapeHtml(complaint.department || "—")}</td></tr>
      <tr><td class="label">Designation</td><td>${escapeHtml(complaint.designation || "—")}</td><td class="label">Complaint Type</td><td>${escapeHtml(complaint.complaintType || "—")}</td></tr>
      <tr><td class="label">Registered On</td><td>${escapeHtml(formatDate(complaint.registrationTime))}</td><td class="label">Completed On</td><td>${escapeHtml(formatDate(complaint.completionTime))}</td></tr>
      <tr><td class="label">Approval Status</td><td><span class="badge">${escapeHtml(approval)}</span></td><td class="label">Reviewed On</td><td>${escapeHtml(formatDate(complaint.reviewedAt))}</td></tr>
      <tr><td class="label">Assigned Support Staff</td><td>${escapeHtml(technician)}</td><td class="label">Priority</td><td>${escapeHtml(complaint.priority || "—")}</td></tr>
      <tr><td class="label">Complaint Status</td><td>${escapeHtml((complaint.complaintStatus || "—").replace("_", " "))}</td><td class="label">SLA Result</td><td>${escapeHtml(slaLabel[sla.state] ?? sla.state)} (Target: ${escapeHtml(formatSlaTarget(complaint.priority, settings))})</td></tr>
      <tr><td class="label">Total Time</td><td>${escapeHtml(formatDuration(sla.elapsedMs))}</td><td class="label">Due / Overdue</td><td>${escapeHtml(sla.dueAt ? formatDate(sla.dueAt) : "N/A")}${sla.state === "breached" && sla.remainingMs !== null ? ` (Over by ${escapeHtml(formatDuration(Math.abs(sla.remainingMs)))})` : ""}</td></tr>
      <tr><td class="label">Complaint Description</td><td colspan="3">${escapeHtml(complaint.complaint || "—")}</td></tr>
      ${approval === "rejected" ? `<tr><td class="label">Rejection Reason</td><td colspan="3">${escapeHtml(complaint.rejectionReason?.trim() || "No reason provided")}</td></tr>` : ""}
    </table>
  </div>

  <div class="section">
    <h2>Complaint Progress / Steps</h2>
    <table>
      <thead>
        <tr style="background:#f3f7f4;">
          <th style="padding:8px;border:1px solid #d7e2d8;text-align:left;">#</th>
          <th style="padding:8px;border:1px solid #d7e2d8;text-align:left;">Step</th>
          <th style="padding:8px;border:1px solid #d7e2d8;text-align:left;">Details</th>
          <th style="padding:8px;border:1px solid #d7e2d8;text-align:left;">Date / Time</th>
        </tr>
      </thead>
      <tbody>${stepsHtml}</tbody>
    </table>
  </div>

  <div class="section">
    <h2>Admin / Support Staff Comments</h2>
    <table>
      <thead>
        <tr style="background:#f3f7f4;">
          <th style="padding:8px;border:1px solid #d7e2d8;text-align:left;">From</th>
          <th style="padding:8px;border:1px solid #d7e2d8;text-align:left;">Comment</th>
          <th style="padding:8px;border:1px solid #d7e2d8;text-align:left;">Date / Time</th>
        </tr>
      </thead>
      <tbody>${commentsHtml}</tbody>
    </table>
  </div>

  <div class="footer">
    <div>IHRA IT Support Management System — Confidential report</div>
    <div>Printed from Reports module</div>
  </div>

  <script>
    (function () {
      function doPrint() { setTimeout(function () { window.focus(); window.print(); }, 150); }
      var logo = document.querySelector('img.logo');
      if (logo && !logo.complete) {
        logo.addEventListener('load', doPrint, { once: true });
        logo.addEventListener('error', doPrint, { once: true });
        setTimeout(doPrint, 1500);
      } else {
        window.addEventListener('load', doPrint, { once: true });
        setTimeout(doPrint, 800);
      }
    })();
  </script>
</body>
</html>`;

    const win = window.open("", "_blank", "width=1024,height=800");
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Period</label>
            <select value={period} onChange={(e) => setPeriod(e.target.value as Period)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100">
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
                <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">To</label>
                <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100" />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Approval</label>
            <select value={approvalFilter} onChange={(e) => setApprovalFilter(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100">
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100">
              <option value="all">All</option>
              {Object.values(complaintStatus).map((s) => (
                <option key={s} value={s}>{s.replace("_", " ")}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, support staff, ID..." className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100" />
        </div>
      </div>

      {/* Stats */}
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
          SLA targets: Critical = {formatSlaTarget(complaintPriority.critical, settings)}, High = {formatSlaTarget(complaintPriority.high, settings)}, Medium = {formatSlaTarget(complaintPriority.medium, settings)}, Low = {formatSlaTarget(complaintPriority.low, settings)}. At-risk threshold: {settings.sla.atRiskPercent}%. Clock starts from {settings.sla.startPoint === "approval" ? "approval time" : "registration time"}. Use <span className="font-medium text-gray-700">View</span> for full details and <span className="font-medium text-gray-700">Print</span> to export a one-page PDF report.
        </p>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                {["Complaint", "Registered", "Approval", "Reviewed / Reason", "Support Staff", "Priority / SLA", "Status", "Completed", "Total time", "SLA result", "Actions"].map((h) => (
                  <th key={h} className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-10 text-center text-sm text-gray-500">
                    No complaints found for the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const approval = c.approvalStatus ?? "pending";
                  const technician = getTechName(c);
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
                          <p className="mt-1 max-w-55 text-xs text-red-700">
                            {c.rejectionReason?.trim() || "No reason provided"}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3 text-gray-700">{technician}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex rounded px-2 py-1 text-xs font-semibold capitalize ${priorityStyles[c.priority ?? ""] ?? "bg-gray-100 text-gray-700"}`}>
                          {c.priority ?? "—"}
                        </span>
                        <p className="mt-1 text-xs text-gray-500">Target: {formatSlaTarget(c.priority, settings)}</p>
                        {sla.dueAt && <p className="text-[11px] text-gray-400">Due: {formatDate(sla.dueAt)}</p>}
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
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelected(c)}
                            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:border-green-700 hover:text-green-800"
                            title="View report"
                          >
                            <Eye size={14} /> View
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePrint(c)}
                            className="inline-flex items-center gap-1 rounded-lg bg-green-800 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-green-900"
                            title="Print / Save as PDF"
                          >
                            <Printer size={14} /> Print
                          </button>
                        </div>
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

      {/* View modal */}
      {selected && (() => {
        const complaint = selected;
        const approval = complaint.approvalStatus ?? "pending";
        const technician = getTechName(complaint);
        const sla = getSlaState({
          registrationTime: complaint.registrationTime,
          priority: complaint.priority,
          approvalStatus: complaint.approvalStatus,
          complaintStatus: complaint.complaintStatus,
          completionTime: complaint.completionTime,
          reviewedAt: complaint.reviewedAt,
          now,
          settings
        });
        const messages = conversations[complaint._id]?.complaintMessage ?? [];
        const steps = buildSteps(complaint, technician);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-gray-200 bg-green-900 px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/logo.png" alt="IHRA Logo" className="h-12 w-12 rounded bg-white/10 object-contain p-1" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-green-100/80">IHRA IT Support Management System</p>
                    <h3 className="text-lg font-semibold">Complaint Report</h3>
                    <p className="mt-0.5 font-mono text-[11px] text-green-100/80">{complaint._id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePrint(complaint)}
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-green-900 hover:bg-green-50"
                  >
                    <Printer size={15} /> Print / PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-lg p-2 text-green-100 hover:bg-white/10 hover:text-white"
                    aria-label="Close"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto p-5" style={{ maxHeight: "calc(90vh - 84px)" }}>
                <div className="grid gap-4 md:grid-cols-2">
                  <Detail label="Complainant" value={complaint.name} />
                  <Detail label="Email" value={complaint.email || "—"} />
                  <Detail label="Phone" value={complaint.phone || "—"} />
                  <Detail label="Department" value={complaint.department || "—"} />
                  <Detail label="Designation" value={complaint.designation || "—"} />
                  <Detail label="Complaint Type" value={complaint.complaintType || "—"} />
                  <Detail label="Registered On" value={formatDate(complaint.registrationTime)} />
                  <Detail label="Completed On" value={formatDate(complaint.completionTime)} />
                  <Detail label="Approval Status" value={approval} badgeClass={approvalStyles[approval]} />
                  <Detail label="Reviewed On" value={formatDate(complaint.reviewedAt)} />
                  <Detail label="Assigned Support Staff" value={technician} />
                  <Detail label="Priority" value={complaint.priority || "—"} badgeClass={priorityStyles[complaint.priority ?? ""]} />
                  <Detail label="Status" value={(complaint.complaintStatus || "—").replace("_", " ")} badgeClass={statusStyles[complaint.complaintStatus ?? ""]} />
                  <Detail label="SLA Result" value={`${slaLabel[sla.state]} (Target: ${formatSlaTarget(complaint.priority, settings)})`} badgeClass={slaBadge[sla.state]} />
                  <Detail label="Total Time" value={formatDuration(sla.elapsedMs)} />
                  <Detail label="Due Date" value={sla.dueAt ? formatDate(sla.dueAt) : "N/A"} />
                </div>

                <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Complaint Description</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-gray-800">{complaint.complaint || "—"}</p>
                </div>

                {approval === "rejected" && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-red-700">Rejection Reason</p>
                    <p className="mt-2 text-sm text-red-800">{complaint.rejectionReason?.trim() || "No reason provided"}</p>
                  </div>
                )}

                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-green-800">Complaint Progress / Steps</h4>
                  <div className="mt-3 space-y-3">
                    {steps.map((step, idx) => (
                      <div key={`${step.title}-${idx}`} className="flex gap-3">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-800 text-xs font-bold text-white">
                          {idx + 1}
                        </div>
                        <div className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-medium text-gray-800">{step.title}</p>
                            <p className="text-xs text-gray-500">{formatDate(step.time)}</p>
                          </div>
                          <p className="mt-1 text-xs text-gray-600">{step.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-green-800">Admin / Support Staff Comments</h4>
                  <div className="mt-3 space-y-2">
                    {messages.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
                        No comments between admin and support staff.
                      </p>
                    ) : (
                      messages.map((m, i) => (
                        <div key={`${m.createdAt ?? i}-${i}`} className="rounded-lg border border-gray-200 bg-white p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
                              {senderLabel(m.sender)}
                            </span>
                            <span className="text-xs text-gray-500">{formatDate(m.createdAt)}</span>
                          </div>
                          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{m.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

function Detail({
  label,
  value,
  badgeClass
}: {
  label: string;
  value: string;
  badgeClass?: string;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{label}</p>
      {badgeClass ? (
        <span className={`mt-1 inline-flex rounded px-2 py-1 text-xs font-semibold capitalize ${badgeClass}`}>
          {value}
        </span>
      ) : (
        <p className="mt-1 text-sm text-gray-800">{value}</p>
      )}
    </div>
  );
}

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
