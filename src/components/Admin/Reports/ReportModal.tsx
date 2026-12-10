"use client";

import { IComplaint, IMessages } from "@/interfaces/interfaces";
import type { AppSettings } from "@/lib/appSettings";
import { Printer, X } from "lucide-react";
import React from "react";
import { formatDuration } from "@/lib/sla";
import { buildSteps, formatDate, formatSlaTarget, getComplaintSla, senderLabel, slaLabel } from "./report-utils";

type Props = {
  complaint: IComplaint;
  technicianName: string;
  settings: AppSettings;
  conversation: IMessages | null;
  onClose: () => void;
  onPrint: () => void;
};

export default function ReportModal({
  complaint,
  technicianName,
  settings,
  conversation,
  onClose,
  onPrint
}: Props) {
  const approval = complaint.approvalStatus ?? "pending";
  const sla = getComplaintSla(complaint, settings, new Date());
  const steps = buildSteps(complaint, technicianName);
  const messages = conversation?.complaintMessage ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 bg-green-900 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/Logo.png" alt="IHRA Logo" className="h-11 w-11 rounded bg-white/10 object-contain p-1" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-green-100/80">IHRA IT Support Management System</p>
              <h3 className="text-lg font-semibold">Complaint report</h3>
              <p className="mt-0.5 font-mono text-[11px] text-green-100/80">{complaint._id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onPrint} className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-green-900 hover:bg-green-50">
              <Printer size={15} /> Print / PDF
            </button>
            <button type="button" onClick={onClose} className="rounded-lg p-2 text-green-100 hover:bg-white/10 hover:text-white" aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-5" style={{ maxHeight: "calc(90vh - 84px)" }}>
          <Section title="Complaint details">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Complainant" value={complaint.name} />
              <Field label="Email" value={complaint.email || "—"} />
              <Field label="Phone" value={complaint.phone || "—"} />
              <Field label="Department" value={complaint.department || "—"} />
              <Field label="Designation" value={complaint.designation || "—"} />
              <Field label="Complaint type" value={complaint.complaintType || "—"} />
              <Field label="Registered" value={formatDate(complaint.registrationTime)} />
              <Field label="Completed" value={formatDate(complaint.completionTime)} />
              <Field label="Approval" value={approval} />
              <Field label="Reviewed on" value={formatDate(complaint.reviewedAt)} />
              <Field label="Assigned to" value={technicianName} />
              <Field label="Priority" value={complaint.priority || "—"} />
              <Field label="Status" value={(complaint.complaintStatus || "—").replace("_", " ")} />
              <Field label="SLA result" value={`${slaLabel(sla.state)} (Target: ${formatSlaTarget(complaint.priority, settings)})`} />
              <Field label="Time taken" value={formatDuration(sla.elapsedMs)} />
              <Field label="Due date" value={sla.dueAt ? formatDate(sla.dueAt) : "N/A"} />
            </div>
            <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Description</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-gray-800">{complaint.complaint || "—"}</p>
            </div>
            {approval === "rejected" && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-red-700">Rejection reason</p>
                <p className="mt-1 text-sm text-red-800">{complaint.rejectionReason?.trim() || "No reason provided"}</p>
              </div>
            )}
          </Section>

          <Section title="Progress / steps">
            <div className="space-y-3">
              {steps.map((step, idx) => (
                <div key={`${step.title}-${idx}`} className="flex gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-800 text-xs font-bold text-white">{idx + 1}</div>
                  <div className="min-w-0 flex-1 rounded-lg border border-gray-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-gray-800">{step.title}</p>
                      <p className="text-xs text-gray-500">{formatDate(step.time)}</p>
                    </div>
                    <p className="mt-1 text-xs text-gray-600">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Admin / Support Staff comments">
            {messages.length === 0 ? (
              <p className="rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
                No comments were recorded between admin and support staff.
              </p>
            ) : (
              <div className="space-y-2">
                {messages.map((m, i) => (
                  <div key={`${m.createdAt ?? i}-${i}`} className="rounded-lg border border-gray-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">{senderLabel(m.sender)}</span>
                      <span className="text-xs text-gray-500">{formatDate(m.createdAt)}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5 first:mt-0">
      <h4 className="mb-3 text-sm font-semibold text-green-800">{title}</h4>
      {children}
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-200 px-3 py-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-sm text-gray-800">{value}</p>
    </div>
  );
}
