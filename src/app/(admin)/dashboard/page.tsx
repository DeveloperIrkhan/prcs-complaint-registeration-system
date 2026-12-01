"use client";
import DashboardCard from "@/components/Admin/DashboardCard";
import { images } from "@/app/Images";
import { useComplaintStore } from "@/features/store";
import { complaintStatus } from "@/enums/complaintStatus";
import React from "react";

const Page = () => {
  const { complaints } = useComplaintStore();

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
        Icon={images.managecomplainticon}
        className="bg-gray-900 text-white transition hover:bg-black hover:shadow-lg"
        totalNumber={total}
        heading="Total"
        text="Complaints received"
      />
      <DashboardCard
        Icon={images.completedicon}
        className="bg-green-100 text-green-900 transition hover:bg-green-800 hover:shadow-lg"
        totalNumber={completed}
        heading="Completed"
        status={complaintStatus.closed}
        text="Resolved and closed"
      />
      <DashboardCard
        Icon={images.processingicon}
        className="bg-amber-100 text-amber-900 transition hover:bg-amber-600 hover:shadow-lg"
        totalNumber={processing}
        status={complaintStatus.in_progress}
        heading="In progress"
        text="Currently being handled"
      />
      <DashboardCard
        Icon={images.pending}
        status={complaintStatus.pending}
        className="bg-blue-100 text-blue-900 transition hover:bg-blue-700 hover:shadow-lg"
        totalNumber={pending}
        heading="Pending"
        text="Waiting for review"
      />
    </div>
  );
};

export default Page;
