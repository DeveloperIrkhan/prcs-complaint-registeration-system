import { complaintPriority } from "@/enums/complaintPriority";
import {
  DEFAULT_APP_SETTINGS,
  slaTargetToHours,
  type AppSettings,
  type SlaTarget
} from "@/lib/appSettings";

export const SLA_HOURS_BY_PRIORITY: Record<complaintPriority, number> = {
  [complaintPriority.critical]: 2,
  [complaintPriority.high]: 6,
  [complaintPriority.medium]: 24,
  [complaintPriority.low]: 24 * 5
};

export function getSlaTarget(
  priority?: complaintPriority | null,
  settings: AppSettings = DEFAULT_APP_SETTINGS
): SlaTarget {
  const key = priority ?? complaintPriority.low;
  return settings.sla.targets[key] ?? DEFAULT_APP_SETTINGS.sla.targets[key];
}

export function getSlaHours(
  priority?: complaintPriority | null,
  settings: AppSettings = DEFAULT_APP_SETTINGS
) {
  if (!priority && settings === DEFAULT_APP_SETTINGS) {
    return SLA_HOURS_BY_PRIORITY[complaintPriority.low];
  }
  return slaTargetToHours(getSlaTarget(priority, settings));
}

export function getDueDate(
  startTime: string | Date,
  priority?: complaintPriority | null,
  settings: AppSettings = DEFAULT_APP_SETTINGS
) {
  const start = new Date(startTime);
  const due = new Date(start);
  due.setHours(due.getHours() + getSlaHours(priority, settings));
  return due;
}

export function formatDuration(ms: number) {
  if (!Number.isFinite(ms) || ms < 0) ms = 0;

  const totalMinutes = Math.floor(ms / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  parts.push(`${minutes}m`);

  return parts.join(" ");
}

export type SlaState = "met" | "breached" | "on_track" | "at_risk" | "not_applicable";

export function getSlaState(input: {
  registrationTime: string | Date;
  priority?: complaintPriority | null;
  approvalStatus?: string | null;
  complaintStatus?: string | null;
  completionTime?: string | Date | null;
  reviewedAt?: string | Date | null;
  now?: Date;
  settings?: AppSettings;
}): { state: SlaState; dueAt: Date | null; elapsedMs: number; remainingMs: number | null } {
  const now = input.now ?? new Date();
  const settings = input.settings ?? DEFAULT_APP_SETTINGS;
  const registrationStart = new Date(input.registrationTime);
  const approvalStatus = input.approvalStatus ?? "pending";

  if (approvalStatus !== "approved") {
    return {
      state: "not_applicable",
      dueAt: null,
      elapsedMs: Math.max(0, now.getTime() - registrationStart.getTime()),
      remainingMs: null
    };
  }

  const start =
    settings.sla.startPoint === "approval" && input.reviewedAt
      ? new Date(input.reviewedAt)
      : registrationStart;

  const dueAt = getDueDate(start, input.priority, settings);
  const isDone =
    input.complaintStatus === "resolved" ||
    input.complaintStatus === "closed";
  const end = isDone && input.completionTime ? new Date(input.completionTime) : now;
  const elapsedMs = Math.max(0, end.getTime() - start.getTime());
  const remainingMs = dueAt.getTime() - end.getTime();

  if (isDone) {
    return {
      state: remainingMs >= 0 ? "met" : "breached",
      dueAt,
      elapsedMs,
      remainingMs
    };
  }

  if (remainingMs < 0) {
    return { state: "breached", dueAt, elapsedMs, remainingMs };
  }

  const totalMs = dueAt.getTime() - start.getTime();
  const usedRatio = totalMs > 0 ? elapsedMs / totalMs : 1;
  const atRiskRatio = Math.min(0.99, Math.max(0.01, settings.sla.atRiskPercent / 100));
  return {
    state: usedRatio >= atRiskRatio ? "at_risk" : "on_track",
    dueAt,
    elapsedMs,
    remainingMs
  };
}
