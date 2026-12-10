import DashboardCard from "@/components/Admin/DashboardCard";
import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintStatus } from "@/enums/complaintStatus";
import { getSessionUser } from "@/lib/auth";
import { listComplaints } from "@/services/complaints.service";
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import React from "react";

const statusBadge: Record<string, string> = {
  [complaintStatus.pending]: "bg-blue-100 text-blue-800",
  [complaintStatus.incomplete]: "bg-gray-100 text-gray-700",
  [complaintStatus.in_progress]: "bg-amber-100 text-amber-800",
  [complaintStatus.resolved]: "bg-green-100 text-green-800",
  [complaintStatus.closed]: "bg-green-100 text-green-800",
};

const approvalBadge: Record<string, string> = {
  [complaintApprovalStatus.pending]: "bg-blue-100 text-blue-800",
  [complaintApprovalStatus.approved]: "bg-green-100 text-green-800",
  [complaintApprovalStatus.rejected]: "bg-red-100 text-red-800",
};

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const Page = async () => {
  const session = await getSessionUser();

  if (!session) redirect("/auth");

  const complaints =
    session.role === "admin" ? await listComplaints(session) : [];

  const total = complaints.length;
  const completed = complaints.filter(
    (item) =>
      (item.complaintStatus === complaintStatus.closed ||
        item.complaintStatus === complaintStatus.resolved) &&
      item.approvalStatus !== complaintApprovalStatus.rejected,
  ).length;
  const processing = complaints.filter(
    (item) => item.complaintStatus === complaintStatus.in_progress,
  ).length;
  const pending = complaints.filter(
    (item) =>
      item.complaintStatus === complaintStatus.pending ||
      item.complaintStatus === complaintStatus.incomplete,
  ).length;

  const awaitingApproval = complaints.filter(
    (item) =>
      (item.approvalStatus ?? complaintApprovalStatus.pending) ===
      complaintApprovalStatus.pending,
  ).length;
  const approved = complaints.filter(
    (item) => item.approvalStatus === complaintApprovalStatus.approved,
  ).length;
  const rejected = complaints.filter(
    (item) => item.approvalStatus === complaintApprovalStatus.rejected,
  ).length;

  const recentComplaints = [...complaints]
    .sort(
      (a, b) =>
        new Date(b.registrationTime).getTime() -
        new Date(a.registrationTime).getTime(),
    )
    .slice(0, 6);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const now = new Date();
  const dayName = now.toLocaleDateString(undefined, { weekday: "long" });
  const monthName = now.toLocaleDateString(undefined, { month: "long" });
  const dayNumber = now.toLocaleDateString(undefined, { day: "numeric" });
  const year = now.toLocaleDateString(undefined, { year: "numeric" });

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-6 py-2">
      <section className="relative overflow-hidden rounded-2xl border border-green-900/10 bg-linear-to-r from-green-900 via-green-800 to-emerald-700 p-6 text-white shadow-sm">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-20 h-48 w-48 rounded-full bg-emerald-300/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-100/80">
              Admin Dashboard
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
              Welcome back, {session.name?.split(" ")[0] || "Admin"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-green-50/85">
              Monitor complaint activity, review new requests, and keep
              resolutions on track.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-sm text-green-50 ring-1 ring-white/15 backdrop-blur-sm">
            <CalendarDays size={18} className="text-green-100" />
            <span>{today}</span>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard
          status="all"
          icon="total"
          className="border border-gray-200 bg-white text-gray-900 hover:border-green-700 hover:shadow-md"
          iconClassName="bg-gray-900 text-white ring-0"
          totalNumber={total}
          heading="Total Complaints"
          text="All received complaints"
        />
        <DashboardCard
          icon="pending"
          status={complaintStatus.pending}
          className="border border-blue-100 bg-blue-50/70 text-blue-950 hover:border-blue-300 hover:shadow-md"
          iconClassName="bg-blue-600 text-white ring-0"
          totalNumber={pending}
          heading="Pending"
          text="Waiting for action"
        />
        <DashboardCard
          icon="in_progress"
          className="border border-amber-100 bg-amber-50/70 text-amber-950 hover:border-amber-300 hover:shadow-md"
          iconClassName="bg-amber-500 text-white ring-0"
          totalNumber={processing}
          status={complaintStatus.in_progress}
          heading="In Progress"
          text="Being handled by team"
        />
        <DashboardCard
          icon="completed"
          className="border border-green-100 bg-green-50/70 text-green-950 hover:border-green-300 hover:shadow-md"
          iconClassName="bg-green-700 text-white ring-0"
          totalNumber={completed}
          heading="Completed"
          status={complaintStatus.closed}
          text="Resolved or closed"
        />
        <DashboardCard
          icon="rejected"
          status="rejected"
          className="border border-red-100 bg-red-50/70 text-red-950 hover:border-red-300 hover:shadow-md"
          iconClassName="bg-red-600 text-white ring-0"
          totalNumber={rejected}
          heading="Rejected"
          text="Rejected complaints"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Recent complaints
              </h2>
              <p className="text-xs text-gray-500">
                Latest complaints submitted by users
              </p>
            </div>
            <Link
              href="/dashboard/manage-complaints"
              className="inline-flex items-center gap-1 text-sm font-medium text-green-800 hover:text-green-900"
            >
              View all <ArrowRight size={15} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left">
                <tr>
                  {["Complainant", "Type", "Status", "Approval", "Date"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentComplaints.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-sm text-gray-500"
                    >
                      No complaints found yet.
                    </td>
                  </tr>
                ) : (
                  recentComplaints.map((c) => {
                    const approval =
                      c.approvalStatus ?? complaintApprovalStatus.pending;
                    return (
                      <tr key={c._id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3">
                          <p className="font-medium text-gray-800">{c.name}</p>
                          <p className="max-w-55 truncate text-xs text-gray-500">
                            {c.department}
                          </p>
                        </td>
                        <td className="px-5 py-3 text-gray-600">
                          {c.complaintType}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadge[c.complaintStatus ?? ""] ?? "bg-gray-100 text-gray-700"}`}
                          >
                            {(c.complaintStatus ?? "unknown").replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${approvalBadge[approval] ?? "bg-gray-100 text-gray-700"}`}
                          >
                            {approval}
                          </span>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-gray-500">
                          {formatDate(c.registrationTime)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-800">
                <ShieldCheck size={18} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Approval overview
                </h2>
                <p className="text-xs text-gray-500">Complaint review status</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <OverviewRow
                label="Awaiting approval"
                value={awaitingApproval}
                total={total}
                color="bg-blue-600"
              />
              <OverviewRow
                label="Approved"
                value={approved}
                total={total}
                color="bg-green-700"
              />
              <OverviewRow
                label="Rejected"
                value={rejected}
                total={total}
                color="bg-red-500"
              />
            </div>

            <div className="mt-5 rounded-xl bg-gray-50 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">
                  Completion rate
                </span>
                <span className="font-semibold text-green-800">
                  {completionRate}%
                </span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-green-700 transition-all"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-gray-500">
                {completed} of {total} complaints resolved or closed.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-800">
                <ClipboardList size={18} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Quick actions
                </h2>
                <p className="text-xs text-gray-500">Common admin tasks</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <QuickLink
                href="/dashboard/manage-complaints"
                label="Manage complaints"
                hint="Review, approve & assign"
              />
              <QuickLink
                href="/dashboard/audit-logs"
                label="Reports"
                hint="Track SLA and print complaint reports"
              />
              <QuickLink
                href="/dashboard/settings"
                label="Settings"
                hint="SLA, types & notifications"
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

function OverviewRow({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-800">
          {value}{" "}
          <span className="text-xs font-normal text-gray-400">
            ({percent}%)
          </span>
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function QuickLink({
  href,
  label,
  hint,
}: {
  href: string;
  label: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 transition hover:border-green-700 hover:bg-green-50/50"
    >
      <div>
        <p className="text-sm font-medium text-gray-800 group-hover:text-green-900">
          {label}
        </p>
        <p className="text-xs text-gray-500">{hint}</p>
      </div>
      <ArrowRight
        size={16}
        className="text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-green-800"
      />
    </Link>
  );
}

export default Page;
