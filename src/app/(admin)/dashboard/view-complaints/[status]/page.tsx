import ComplaintsTable from "@/components/Admin/ComplaintsTable";
import SectionHeading from "@/components/ui/SectionHeading";
import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintStatus } from "@/enums/complaintStatus";
import { getSessionUser } from "@/lib/auth";
import { listComplaints } from "@/services/complaints.service";
import { getTeamMembers } from "@/services/users.service";
import { IComplaint } from "@/interfaces/interfaces";
import { redirect } from "next/navigation";
import React, { Suspense } from "react";

const titleForStatus = (status: string) => {
  switch (status) {
    case complaintStatus.closed:
      return "Completed Complaints";
    case complaintStatus.pending:
      return "Pending Complaints";
    case complaintStatus.in_progress:
      return "Complaints In Progress";
    case "rejected":
      return "Rejected Complaints";
    case "all":
      return "All Complaints";
    default:
      return "Complaints";
  }
};

const filterByStatus = (complaints: IComplaint[], status: string) => {
  switch (status) {
    case complaintStatus.closed:
    case complaintStatus.resolved:
      return complaints.filter(
        (item) =>
          (item.complaintStatus === complaintStatus.closed ||
            item.complaintStatus === complaintStatus.resolved) &&
          item.approvalStatus !== complaintApprovalStatus.rejected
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
    case "rejected":
      return complaints.filter(
        (item) => item.approvalStatus === complaintApprovalStatus.rejected
      );
    case "all":
      return complaints;
    default:
      return [];
  }
};

const Page = async ({
  params
}: {
  params: Promise<{ status: string }>;
}) => {
  const session = await getSessionUser();

  if (!session) redirect("/auth");

  const { status } = await params;

  const [complaints, members] = await Promise.all([
    listComplaints(session),
    getTeamMembers(session.role)
  ]);

  const filteredComplaints = filterByStatus(complaints, status);

  return (
    <div className="flex h-full w-full flex-col px-1 py-2">
      <SectionHeading
        title={titleForStatus(status)}
        lineColor="bg-green-800"
        subtitle="Filter and open a complaint to see its full history."
        subtitleColor="text-gray-600"
        textColor="text-green-800"
      />

      <Suspense
        fallback={
          <p className="py-10 text-center text-sm text-gray-500">
            Loading complaints...
          </p>
        }
      >
        <ComplaintsTable complaints={filteredComplaints} members={members} />
      </Suspense>
    </div>
  );
};

export default Page;
