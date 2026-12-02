import DashboardCard from "@/components/Admin/DashboardCard";
import { complaintStatus } from "@/enums/complaintStatus";
import { getSessionUser } from "@/lib/auth";
import { listComplaints } from "@/services/complaints.service";
import { redirect } from "next/navigation";
import React from "react";

const Page = async () => {
  const session = await getSessionUser();

  if (!session) redirect("/auth");

  const complaints =
    session.role === "admin" ? await listComplaints(session) : [];

  const total = complaints.length;
  const completed = complaints.filter(
    (item) =>
      item.complaintStatus === complaintStatus.closed ||
      item.complaintStatus === complaintStatus.resolved
  ).length;
  const processing = complaints.filter(
    (item) => item.complaintStatus === complaintStatus.in_progress
  ).length;
  const pending = complaints.filter(
    (item) =>
      item.complaintStatus === complaintStatus.pending ||
      item.complaintStatus === complaintStatus.incomplete
  ).length;

  return (
    <div className="my-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <DashboardCard
        status="all"
        icon="total"
        className="bg-gray-900 text-white hover:bg-black hover:shadow-lg"
        iconClassName="bg-white/10 text-white ring-white/10"
        totalNumber={total}
        heading="Total"
        text="Complaints received"
      />
      <DashboardCard
        icon="completed"
        className="bg-green-100 text-green-900 hover:bg-green-800 hover:text-white hover:shadow-lg"
        iconClassName="bg-green-200/70 text-green-800 group-hover:bg-white/15 group-hover:text-white"
        totalNumber={completed}
        heading="Completed"
        status={complaintStatus.closed}
        text="Resolved and closed"
      />
      <DashboardCard
        icon="in_progress"
        className="bg-amber-100 text-amber-900 hover:bg-amber-600 hover:text-white hover:shadow-lg"
        iconClassName="bg-amber-200/70 text-amber-800 group-hover:bg-white/15 group-hover:text-white"
        totalNumber={processing}
        status={complaintStatus.in_progress}
        heading="In progress"
        text="Currently being handled"
      />
      <DashboardCard
        icon="pending"
        status={complaintStatus.pending}
        className="bg-blue-100 text-blue-900 hover:bg-blue-700 hover:text-white hover:shadow-lg"
        iconClassName="bg-blue-200/70 text-blue-800 group-hover:bg-white/15 group-hover:text-white"
        totalNumber={pending}
        heading="Pending"
        text="Waiting for review"
      />
    </div>
  );
};

export default Page;
