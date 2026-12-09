import { complaintPriority } from "@/enums/complaintPriority";

export type SlaUnit = "hours" | "days";
export type SlaStartPoint = "registration" | "approval";

export type SlaTarget = {
  value: number;
  unit: SlaUnit;
};

export type SlaSettings = {
  targets: Record<complaintPriority, SlaTarget>;
  atRiskPercent: number;
  startPoint: SlaStartPoint;
};

export type NotificationSettings = {
  notifyOnRegistered: boolean;
  notifyOnApprovedRejected: boolean;
  notifyOnAssigned: boolean;
  notifyOnStatusChanged: boolean;
  complaintFromEmail: string;
};

export type ComplaintTypeConfig = {
  id: string;
  label: string;
  enabled: boolean;
};

export type AppSettings = {
  sla: SlaSettings;
  notifications: NotificationSettings;
  complaintTypes: ComplaintTypeConfig[];
};

export const DEFAULT_COMPLAINT_TYPES: ComplaintTypeConfig[] = [
  { id: "Network", label: "Network", enabled: true },
  { id: "Software", label: "Software", enabled: true },
  { id: "Hardware", label: "Hardware", enabled: true },
  { id: "Email", label: "Email", enabled: true },
  { id: "Printer", label: "Printer", enabled: true },
  { id: "InternetProblem", label: "Internet problem", enabled: true },
  { id: "Others", label: "Other", enabled: true }
];

export const DEFAULT_APP_SETTINGS: AppSettings = {
  sla: {
    targets: {
      [complaintPriority.critical]: { value: 2, unit: "hours" },
      [complaintPriority.high]: { value: 6, unit: "hours" },
      [complaintPriority.medium]: { value: 24, unit: "hours" },
      [complaintPriority.low]: { value: 5, unit: "days" }
    },
    atRiskPercent: 75,
    startPoint: "registration"
  },
  notifications: {
    notifyOnRegistered: true,
    notifyOnApprovedRejected: true,
    notifyOnAssigned: true,
    notifyOnStatusChanged: true,
    complaintFromEmail: "mongo.db@ihra.gov.pk"
  },
  complaintTypes: DEFAULT_COMPLAINT_TYPES
};

function slugifyComplaintType(value: string) {
  return value
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part, index) =>
      index === 0
        ? part.charAt(0).toUpperCase() + part.slice(1)
        : part.charAt(0).toUpperCase() + part.slice(1)
    )
    .join("");
}

function normalizeComplaintTypes(input: unknown): ComplaintTypeConfig[] {
  if (!Array.isArray(input)) return DEFAULT_COMPLAINT_TYPES;

  const usedIds = new Set<string>();
  const normalized: ComplaintTypeConfig[] = [];

  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Partial<ComplaintTypeConfig> & { value?: string; name?: string };

    const labelSource =
      typeof raw.label === "string" && raw.label.trim()
        ? raw.label
        : typeof raw.name === "string" && raw.name.trim()
          ? raw.name
          : typeof raw.id === "string"
            ? raw.id
            : "";

    const label = labelSource.trim();
    if (!label) continue;

    const idSource =
      typeof raw.id === "string" && raw.id.trim()
        ? raw.id
        : typeof raw.value === "string" && raw.value.trim()
          ? raw.value
          : slugifyComplaintType(label);

    let id = slugifyComplaintType(idSource) || slugifyComplaintType(label);
    if (!id) continue;

    while (usedIds.has(id)) {
      id = `${id}Type`;
    }

    usedIds.add(id);
    normalized.push({
      id,
      label,
      enabled: typeof raw.enabled === "boolean" ? raw.enabled : true
    });
  }

  return normalized.length > 0 ? normalized : DEFAULT_COMPLAINT_TYPES;
}

export function normalizeAppSettings(input?: Partial<AppSettings> | null): AppSettings {
  const raw = (input ?? {}) as Partial<AppSettings> & { [key: string]: unknown };
  const sla = (raw.sla ?? {}) as Partial<SlaSettings>;
  const notifications = (raw.notifications ?? {}) as Partial<NotificationSettings>;
  const targets = (sla.targets ?? {}) as Partial<Record<complaintPriority, Partial<SlaTarget>>>;

  const normalizeTarget = (
    priority: complaintPriority,
    fallback: SlaTarget
  ): SlaTarget => {
    const target = targets[priority] ?? {};
    const value = Number(target.value);
    const unit = target.unit === "days" || target.unit === "hours" ? target.unit : fallback.unit;

    return {
      value: Number.isFinite(value) && value > 0 ? value : fallback.value,
      unit
    };
  };

  const atRiskPercent = Number(sla.atRiskPercent);

  return {
    sla: {
      targets: {
        [complaintPriority.critical]: normalizeTarget(
          complaintPriority.critical,
          DEFAULT_APP_SETTINGS.sla.targets.critical
        ),
        [complaintPriority.high]: normalizeTarget(
          complaintPriority.high,
          DEFAULT_APP_SETTINGS.sla.targets.high
        ),
        [complaintPriority.medium]: normalizeTarget(
          complaintPriority.medium,
          DEFAULT_APP_SETTINGS.sla.targets.medium
        ),
        [complaintPriority.low]: normalizeTarget(
          complaintPriority.low,
          DEFAULT_APP_SETTINGS.sla.targets.low
        )
      },
      atRiskPercent:
        Number.isFinite(atRiskPercent) && atRiskPercent >= 1 && atRiskPercent <= 99
          ? Math.round(atRiskPercent)
          : DEFAULT_APP_SETTINGS.sla.atRiskPercent,
      startPoint:
        sla.startPoint === "approval" || sla.startPoint === "registration"
          ? sla.startPoint
          : DEFAULT_APP_SETTINGS.sla.startPoint
    },
    notifications: {
      notifyOnRegistered:
        typeof notifications.notifyOnRegistered === "boolean"
          ? notifications.notifyOnRegistered
          : DEFAULT_APP_SETTINGS.notifications.notifyOnRegistered,
      notifyOnApprovedRejected:
        typeof notifications.notifyOnApprovedRejected === "boolean"
          ? notifications.notifyOnApprovedRejected
          : DEFAULT_APP_SETTINGS.notifications.notifyOnApprovedRejected,
      notifyOnAssigned:
        typeof notifications.notifyOnAssigned === "boolean"
          ? notifications.notifyOnAssigned
          : DEFAULT_APP_SETTINGS.notifications.notifyOnAssigned,
      notifyOnStatusChanged:
        typeof notifications.notifyOnStatusChanged === "boolean"
          ? notifications.notifyOnStatusChanged
          : DEFAULT_APP_SETTINGS.notifications.notifyOnStatusChanged,
      complaintFromEmail:
        typeof notifications.complaintFromEmail === "string" && notifications.complaintFromEmail.trim()
          ? notifications.complaintFromEmail.trim()
          : DEFAULT_APP_SETTINGS.notifications.complaintFromEmail
    },
    complaintTypes: normalizeComplaintTypes(raw.complaintTypes)
  };
}

export function getEnabledComplaintTypes(settings: AppSettings) {
  return settings.complaintTypes.filter((type) => type.enabled);
}

export function slaTargetToHours(target: SlaTarget) {
  return target.unit === "days" ? target.value * 24 : target.value;
}
