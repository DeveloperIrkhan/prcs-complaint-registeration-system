import PublicPageShell from "@/components/Public/PublicPageShell";
import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintStatus } from "@/enums/complaintStatus";
import { ComplaintType } from "@/enums/ComplaintType/ComplaintType";
import { findPublicComplaint } from "@/services/complaints.service";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  Search,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import React from "react";

const statusSteps = [
  {
    value: complaintStatus.incomplete,
    label: "Received",
    hint: "Complaint logged",
  },
  {
    value: complaintStatus.pending,
    label: "Under review",
    hint: "Initial assessment",
  },
  {
    value: complaintStatus.in_progress,
    label: "In progress",
    hint: "Officer assigned",
  },
  {
    value: complaintStatus.resolved,
    label: "Resolved",
    hint: "Outcome recorded",
  },
  {
    value: complaintStatus.closed,
    label: "Closed",
    hint: "Case complete",
  },
];

const statusStyles: Record<string, string> = {
  [complaintStatus.incomplete]: "bg-gray-100 text-gray-700 ring-gray-200",
  [complaintStatus.pending]: "bg-amber-50 text-amber-800 ring-amber-200",
  [complaintStatus.in_progress]: "bg-blue-50 text-blue-800 ring-blue-200",
  [complaintStatus.resolved]: "bg-green-50 text-green-800 ring-green-200",
  [complaintStatus.closed]: "bg-black text-white ring-black",
};

const formatLabel = (value?: string | null) => {
  if (!value) return "Not available";

  return value
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (character) => character.toUpperCase());
};

const formatDate = (value?: string | null) => {
  if (!value) return "Not available";

  return new Date(value).toLocaleString();
};

const Detail = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
      {label}
    </p>
    <p className="mt-1.5 wrap-break-word text-sm font-medium text-gray-800">
      {value}
    </p>
  </div>
);

const Page = async ({
  params,
}: {
  params: Promise<{ trackingId: string }>;
}) => {
  const { trackingId } = await params;
  const complaint = await findPublicComplaint(trackingId);

  if (!complaint) {
    return (
      <PublicPageShell active="track">
        <div className="mx-auto max-w-3xl px-4 py-16 md:py-20">
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm md:p-12">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-800">
              <Search size={24} />
            </span>
            <h1 className="mt-6 text-2xl font-bold tracking-tight text-gray-900">
              We could not find that complaint
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600">
              Check the tracking ID and try again. If you registered the
              complaint just now, the confirmation email may still be on its
              way.
            </p>
            <p className="mt-4 font-mono text-xs text-gray-400">{trackingId}</p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/complaint-tracking"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
              >
                Try again
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/register-complaint"
                className="inline-flex items-center justify-center rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-green-700 hover:text-green-800"
              >
                Register a complaint
              </Link>
            </div>
          </div>
        </div>
      </PublicPageShell>
    );
  }

  const status = complaint.complaintStatus ?? "";
  const currentStatusIndex = status
    ? statusSteps.findIndex(
        (step) => step.value.toLowerCase() === status.toLowerCase(),
      )
    : -1;
  const progress =
    currentStatusIndex >= 0
      ? ((currentStatusIndex + 1) / statusSteps.length) * 100
      : 0;

  return (
    <PublicPageShell active="track">
      <div className="bg-gray-50">
        <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 lg:py-16">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-green-800">
                <ShieldCheck size={14} />
                Official complaint status
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
                Complaint progress
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Reference ID:{" "}
                <span className="font-mono font-medium text-gray-700">
                  {complaint._id}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 ${
                  statusStyles[status] ??
                  "bg-gray-100 text-gray-700 ring-gray-200"
                }`}
              >
                {formatLabel(status)}
              </span>
              <Link
                href="/complaint-tracking"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-green-700 hover:text-green-800"
              >
                <Search size={16} />
                Track another
              </Link>
            </div>
          </div>
          <div>
            {complaint.approvalStatus === complaintApprovalStatus.rejected && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
                <p className="font-semibold">Complaint rejected</p>
                <p className="mt-1">
                  This complaint has been rejected by the IHRA IT support team.
                  Please contact the relevant department for further assistance.
                </p>
              </div>
            )}
            {complaint.approvalStatus === complaintApprovalStatus.pending && (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                <p className="font-semibold">Complaint pending approval</p>
                <p className="mt-1">
                  This complaint is currently under review by the IHRA IT
                  support team. You will be notified once a decision has been made.
                </p>
              </div>
            )}
            {complaint.approvalStatus === complaintApprovalStatus.approved && (
              <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5 text-sm text-green-800">
                <p className="font-semibold">Complaint approved</p>
                <p className="mt-1">
                  This complaint has been approved by the IHRA IT support team.
                </p>
              </div>
            )}
          </div>
          <section className="mt-8 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Current progress
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Each stage is recorded by the IHRA complaint team.
                </p>
              </div>
              <p className="text-sm font-semibold text-green-800">
                {currentStatusIndex >= 0
                  ? `Stage ${currentStatusIndex + 1} of ${statusSteps.length}`
                  : "Status being updated"}
              </p>
            </div>

            <div className="mt-10 overflow-x-auto pb-2">
              <div className="relative flex min-w-[620px] justify-between">
                <div className="absolute left-0 right-0 top-3 h-1 rounded-full bg-gray-200" />
                <div
                  className="absolute left-0 top-3 h-1 rounded-full bg-green-800 transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />

                {statusSteps.map((step, index) => {
                  const isComplete = index < currentStatusIndex;
                  const isCurrent = index === currentStatusIndex;
                  const isActive = isComplete || isCurrent;

                  return (
                    <div
                      key={step.value}
                      className="relative z-10 flex w-[110px] flex-col items-center text-center"
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all ${
                          isActive
                            ? "border-green-800 bg-green-800 text-white"
                            : "border-gray-300 bg-white text-gray-300"
                        } ${isCurrent ? "ring-4 ring-green-100" : ""}`}
                      >
                        {isComplete ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isCurrent ? "bg-white" : "bg-gray-300"
                            }`}
                          />
                        )}
                      </span>
                      <p
                        className={`mt-3 text-sm font-semibold ${
                          isActive ? "text-green-800" : "text-gray-400"
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="mt-1 text-[11px] text-gray-400">
                        {step.hint}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
            <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-800">
                  <FileText size={20} />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Complaint details
                  </h2>
                  <p className="text-xs text-gray-500">
                    Submitted through the IHRA portal
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Description
                </p>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-gray-700">
                  {complaint.complaint}
                </p>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Detail
                  label="Complaint type"
                  value={formatLabel(complaint.complaintType)}
                />
                <Detail label="Department" value={complaint.department} />
                <Detail
                  label="Priority"
                  value={formatLabel(complaint.priority)}
                />
                <Detail
                  label="Assigned officer"
                  value={
                    complaint.assignedTo
                      ? "Assigned to our team"
                      : "Waiting for assignment"
                  }
                />
                <Detail
                  label="Registered on"
                  value={formatDate(complaint.registrationTime)}
                />
                <Detail
                  label="Last updated"
                  value={formatDate(complaint.updatedAt)}
                />
              </div>
            </section>

            <aside className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-800">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Submitted by
                  </h2>
                  <p className="text-xs text-gray-500">
                    Registered contact details
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <Detail label="Name" value={complaint.name} />
                <Detail label="Email" value={complaint.email} />
                <Detail
                  label="Phone"
                  value={complaint.phone || "Not provided"}
                />
                <Detail
                  label="Designation"
                  value={complaint.designation || "Not provided"}
                />
                <Detail label="Department" value={complaint.department} />
              </div>

              <div className="mt-7 rounded-2xl bg-black p-5 text-white">
                <div className="flex items-center gap-2 text-green-300">
                  <Clock3 size={16} />
                  <p className="text-xs font-semibold uppercase tracking-wide">
                    Keep your ID safe
                  </p>
                </div>
                <p className="mt-2 text-sm leading-6 text-gray-300">
                  Use this tracking ID to check progress and refer to your
                  complaint in any follow-up.
                </p>
                <Link
                  href="/register-complaint"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white hover:underline"
                >
                  Register another complaint
                  <ArrowRight size={15} />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </PublicPageShell>
  );
};

export default Page;
