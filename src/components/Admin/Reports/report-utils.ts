import { complaintPriority } from "@/enums/complaintPriority";
import { IComplaint, IMessages } from "@/interfaces/interfaces";
import { DEFAULT_APP_SETTINGS, type AppSettings } from "@/lib/appSettings";
import { formatDuration, getSlaState, getSlaTarget } from "@/lib/sla";

export type Period = "all" | "today" | "month" | "year" | "custom";

export function formatDate(value?: string | Date | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

export function formatDateOnly(value?: string | Date | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function shortId(id: string) {
  if (id.length <= 10) return id;
  return `${id.slice(0, 6)}…${id.slice(-4)}`;
}

export function formatSlaTarget(priority?: complaintPriority | null, settings: AppSettings = DEFAULT_APP_SETTINGS) {
  const target = getSlaTarget(priority, settings);
  const unit = target.unit === "days" ? "day" : "hour";
  return `${target.value} ${unit}${target.value === 1 ? "" : "s"}`;
}

export function slaLabel(state: string) {
  const map: Record<string, string> = {
    met: "Met",
    breached: "Breached",
    on_track: "On track",
    at_risk: "At risk",
    not_applicable: "N/A"
  };
  return map[state] ?? state;
}

export function senderLabel(sender?: string) {
  if (sender === "isAdmin" || sender === "admin") return "Admin";
  if (sender === "isTechnician" || sender === "technician") return "Support Staff";
  return sender || "Unknown";
}

export function buildSteps(complaint: IComplaint, technicianName: string) {
  const steps: { title: string; detail: string; time?: string | null }[] = [];

  steps.push({
    title: "Complaint registered",
    detail: `Submitted by ${complaint.name} (${complaint.department || "No department"}).`,
    time: complaint.registrationTime
  });

  const approval = complaint.approvalStatus ?? "pending";
  if (approval === "approved") {
    steps.push({
      title: "Approved by admin",
      detail: "The complaint was reviewed and approved.",
      time: complaint.reviewedAt
    });
  } else if (approval === "rejected") {
    steps.push({
      title: "Rejected by admin",
      detail: complaint.rejectionReason?.trim()
        ? `Reason: ${complaint.rejectionReason}`
        : "The complaint was rejected.",
      time: complaint.reviewedAt
    });
  } else {
    steps.push({
      title: "Waiting for admin review",
      detail: "No approval decision has been recorded yet.",
      time: null
    });
  }

  if (complaint.assignedTo) {
    steps.push({
      title: "Assigned to support staff",
      detail: `Assigned to ${technicianName}${complaint.priority ? ` (Priority: ${complaint.priority})` : ""}.`,
      time: complaint.updatedAt
    });
  }

  if (complaint.complaintStatus) {
    steps.push({
      title: "Current status",
      detail: `Current status: ${complaint.complaintStatus.replace("_", " ")}.`,
      time: complaint.updatedAt
    });
  }

  if (complaint.completionTime) {
    steps.push({
      title: "Completed",
      detail: "The complaint was resolved/closed.",
      time: complaint.completionTime
    });
  }

  return steps;
}

export function getComplaintSla(complaint: IComplaint, settings: AppSettings, now = new Date()) {
  return getSlaState({
    registrationTime: complaint.registrationTime,
    priority: complaint.priority,
    approvalStatus: complaint.approvalStatus,
    complaintStatus: complaint.complaintStatus,
    completionTime: complaint.completionTime,
    reviewedAt: complaint.reviewedAt,
    now,
    settings
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function printComplaintReport(args: {
  complaint: IComplaint;
  technicianName: string;
  settings: AppSettings;
  conversation: IMessages | null;
}) {
  const { complaint, technicianName, settings, conversation } = args;
  const sla = getComplaintSla(complaint, settings, new Date());
  const approval = complaint.approvalStatus ?? "pending";
  const steps = buildSteps(complaint, technicianName);
  const messages = conversation?.complaintMessage ?? [];
  const logoUrl = `${window.location.origin}/assets/logo.png`;
  const generatedAt = new Date().toLocaleString();

  const stepsHtml = steps
    .map(
      (s, i) => `<tr>
        <td style="padding:7px;border:1px solid #d9e3da;width:28px;text-align:center;">${i + 1}</td>
        <td style="padding:7px;border:1px solid #d9e3da;width:170px;font-weight:600;">${escapeHtml(s.title)}</td>
        <td style="padding:7px;border:1px solid #d9e3da;">${escapeHtml(s.detail)}</td>
        <td style="padding:7px;border:1px solid #d9e3da;width:150px;white-space:nowrap;">${escapeHtml(formatDate(s.time))}</td>
      </tr>`
    )
    .join("");

  const commentsHtml = messages.length
    ? messages
        .map(
          (m) => `<tr>
            <td style="padding:7px;border:1px solid #d9e3da;width:110px;font-weight:600;">${escapeHtml(senderLabel(m.sender))}</td>
            <td style="padding:7px;border:1px solid #d9e3da;">${escapeHtml(m.message || "")}</td>
            <td style="padding:7px;border:1px solid #d9e3da;width:150px;white-space:nowrap;">${escapeHtml(formatDate(m.createdAt))}</td>
          </tr>`
        )
        .join("")
    : `<tr><td colspan="3" style="padding:10px;border:1px solid #d9e3da;color:#666;">No comments were recorded between admin and support staff.</td></tr>`;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Complaint Report - ${escapeHtml(complaint._id)}</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #1f2937; font-size: 11px; line-height: 1.4; }
    .header { display:flex; align-items:center; gap:14px; border-bottom:2px solid #166534; padding-bottom:10px; margin-bottom:10px; }
    .logo { width:56px; height:56px; object-fit:contain; }
    h1 { margin:0; font-size:16px; color:#166534; }
    .sub { margin:2px 0 0; color:#4b5563; font-size:10.5px; }
    .title { margin:10px 0 8px; font-size:13px; font-weight:700; color:#111827; }
    .meta { display:flex; justify-content:space-between; gap:10px; font-size:10px; color:#4b5563; margin-bottom:10px; }
    .section { margin-top:10px; }
    .section h2 { margin:0 0 6px; font-size:11.5px; color:#166534; padding-left:8px; border-left:4px solid #166534; }
    table { width:100%; border-collapse:collapse; }
    .details td { padding:6px 8px; border:1px solid #d9e3da; vertical-align:top; }
    .label { width:18%; background:#f4f8f5; font-weight:700; color:#374151; }
    th { background:#f4f8f5; text-align:left; padding:7px; border:1px solid #d9e3da; font-size:10.5px; }
    .footer { margin-top:10px; padding-top:8px; border-top:1px solid #d9e3da; display:flex; justify-content:space-between; font-size:9px; color:#6b7280; }
  </style>
</head>
<body>
  <div class="header">
    <img class="logo" src="${logoUrl}" alt="IHRA Logo" />
    <div>
      <h1>Islamabad Healthcare Regulatory Authority (IHRA)</h1>
      <p class="sub">IT Support Management System</p>
      <p class="sub">Complaint Report</p>
    </div>
  </div>

  <div class="meta">
    <div><strong>Generated on:</strong> ${escapeHtml(generatedAt)}</div>
    <div><strong>Complaint ID:</strong> ${escapeHtml(complaint._id)}</div>
  </div>

  <div class="section">
    <h2>Complaint details</h2>
    <table class="details">
      <tr><td class="label">Complainant</td><td>${escapeHtml(complaint.name)}</td><td class="label">Email</td><td>${escapeHtml(complaint.email || "—")}</td></tr>
      <tr><td class="label">Phone</td><td>${escapeHtml(complaint.phone || "—")}</td><td class="label">Department</td><td>${escapeHtml(complaint.department || "—")}</td></tr>
      <tr><td class="label">Designation</td><td>${escapeHtml(complaint.designation || "—")}</td><td class="label">Complaint type</td><td>${escapeHtml(complaint.complaintType || "—")}</td></tr>
      <tr><td class="label">Registered</td><td>${escapeHtml(formatDate(complaint.registrationTime))}</td><td class="label">Completed</td><td>${escapeHtml(formatDate(complaint.completionTime))}</td></tr>
      <tr><td class="label">Approval</td><td>${escapeHtml(approval)}</td><td class="label">Reviewed on</td><td>${escapeHtml(formatDate(complaint.reviewedAt))}</td></tr>
      <tr><td class="label">Assigned to</td><td>${escapeHtml(technicianName)}</td><td class="label">Priority</td><td>${escapeHtml(complaint.priority || "—")}</td></tr>
      <tr><td class="label">Status</td><td>${escapeHtml((complaint.complaintStatus || "—").replace("_", " "))}</td><td class="label">SLA result</td><td>${escapeHtml(slaLabel(sla.state))} (Target: ${escapeHtml(formatSlaTarget(complaint.priority, settings))})</td></tr>
      <tr><td class="label">Time taken</td><td>${escapeHtml(formatDuration(sla.elapsedMs))}</td><td class="label">Due date</td><td>${escapeHtml(sla.dueAt ? formatDate(sla.dueAt) : "N/A")}</td></tr>
      <tr><td class="label">Description</td><td colspan="3">${escapeHtml(complaint.complaint || "—")}</td></tr>
      ${approval === "rejected" ? `<tr><td class="label">Rejection reason</td><td colspan="3">${escapeHtml(complaint.rejectionReason?.trim() || "No reason provided")}</td></tr>` : ""}
    </table>
  </div>

  <div class="section">
    <h2>Progress / steps</h2>
    <table>
      <thead><tr><th>#</th><th>Step</th><th>Details</th><th>Date / time</th></tr></thead>
      <tbody>${stepsHtml}</tbody>
    </table>
  </div>

  <div class="section">
    <h2>Admin / Support Staff comments</h2>
    <table>
      <thead><tr><th>From</th><th>Comment</th><th>Date / time</th></tr></thead>
      <tbody>${commentsHtml}</tbody>
    </table>
  </div>

  <div class="footer">
    <div>IHRA IT Support Management System — Confidential</div>
    <div>Reports module</div>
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
}
