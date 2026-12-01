"use client";
import ComplaintsTable from "@/components/Admin/ComplaintsTable";
import SectionHeading from "@/components/ui/SectionHeading";
import { complaintStatus } from "@/enums/complaintStatus";
import { useComplaintStore } from "@/features/store";
import { IComplaint } from "@/interfaces/interfaces";
import { useParams } from "next/navigation";
import React, { useMemo } from "react";

const titleForStatus = (status: string) => {
  switch (status) {
    case complaintStatus.closed:
      return "Completed Complaints";
    case complaintStatus.pending:
      return "Pending Complaints";
    case complaintStatus.in_progress:
      return "Complaints In Progress";
    case "all":
      return "All Complaints";
    default:
      return "Complaints";
  }
};

const Page = () => {
  const params = useParams();
  const status = String(params?.status ?? "all");
  const { complaints } = useComplaintStore();

  const filteredComplaints = useMemo<IComplaint[]>(() => {
    switch (status) {
      case complaintStatus.closed:
      case complaintStatus.resolved:
        return complaints.filter(
          (item) =>
            item.complaintStatus === complaintStatus.closed ||
            item.complaintStatus === complaintStatus.resolved
        );
      case complaintStatus.pending:
      case complaintStatus.incomplete:
        return complaints.filter(
          (item) =>
            item.complaintStatus === complaintStatus.pending ||
            item.complaintStatus === complaintStatus.incomplete
        );
      case complaintStatus.in_progress:
        return complaints.filter(
          (item) => item.complaintStatus === complaintStatus.in_progress
        );
      case "all":
        return complaints;
      default:
        return [];
    }
  }, [complaints, status]);

  return (
    <div className="flex h-full w-full flex-col px-1 py-2">
      <SectionHeading
        title={titleForStatus(status)}
        lineColor="bg-green-800"
        subtitle="Filter and open a complaint to see its full history."
        subtitleColor="text-gray-600"
        textColor="text-green-800"
      />

      <ComplaintsTable complaints={filteredComplaints} />
    </div>
  );
};

export default Page;
