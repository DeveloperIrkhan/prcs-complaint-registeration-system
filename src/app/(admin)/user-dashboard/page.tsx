"use client";
import ComplaintAccordion from "@/components/Admin/user-dashboard/ComplaintAccordion";
import PieChart from "@/components/Charts/PieChart";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { complaintStatus } from "@/enums/complaintStatus";
import { useComplaintStore } from "@/features/store";
import { getWithExpiry } from "@/helpers/storageHelper";
import React, { useEffect, useMemo, useState } from "react";

interface StoredUser {
  _id: string;
  name: string;
  role: string;
}

const Page = () => {
  const { complaints } = useComplaintStore();
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const loggedInUser = getWithExpiry<StoredUser>("userLogin");
    setUserId(loggedInUser?._id ?? null);
  }, []);

  const assignedComplaints = useMemo(() => {
    if (!userId) return [];

    return complaints
      .filter((item) => item.assignedTo === userId)
      .sort(
        (a, b) =>
          new Date(b.updatedAt ?? b.registrationTime ?? "").getTime() -
          new Date(a.updatedAt ?? a.registrationTime ?? "").getTime()
      );
  }, [complaints, userId]);

  const total = assignedComplaints.length;
  const pending = assignedComplaints.filter(
    (item) => item.complaintStatus === complaintStatus.pending
  ).length;
  const inProgress = assignedComplaints.filter(
    (item) => item.complaintStatus === complaintStatus.in_progress
  ).length;
  const incomplete = assignedComplaints.filter(
    (item) => item.complaintStatus === complaintStatus.incomplete
  ).length;
  const completed = assignedComplaints.filter(
    (item) =>
      item.complaintStatus === complaintStatus.resolved ||
      item.complaintStatus === complaintStatus.closed
  ).length;

  return (
    <Container>
      <div className="my-3">
        <SectionHeading
          title="My Dashboard"
          subtitle="Complaints assigned to you by the admin team"
          subtitleColor="text-gray-600"
          lineColor="bg-green-800"
          textColor="text-green-800"
        />
      </div>

      <div className="grid gap-2 rounded-xl bg-gray-100 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <PieChart
          insideTitle="Open tasks"
          chartTitle="Open / Total"
          totalValue={total}
          calculatedValue={pending + inProgress}
        />
        <PieChart
          insideTitle="In progress"
          chartTitle="In progress"
          totalValue={total}
          calculatedValue={inProgress}
        />
        <PieChart
          insideTitle="Pending"
          chartTitle="Pending"
          totalValue={total}
          calculatedValue={pending}
        />
        <PieChart
          insideTitle="Incomplete"
          chartTitle="Incomplete"
          totalValue={total}
          calculatedValue={incomplete}
        />
        <PieChart
          insideTitle="Completed"
          chartTitle="Completed"
          totalValue={total}
          calculatedValue={completed}
        />
      </div>

      <div className="my-4 flex w-full flex-col gap-3 rounded-xl bg-gray-100 p-4">
        {assignedComplaints.length > 0 ? (
          assignedComplaints.map((complaint) => (
            <ComplaintAccordion key={complaint._id} complaint={complaint} />
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 bg-white py-12 text-center">
            <p className="font-medium text-gray-700">
              No complaints assigned yet
            </p>
            <p className="mt-1 text-sm text-gray-500">
              New assignments from the admin will appear here.
            </p>
          </div>
        )}
      </div>
    </Container>
  );
};

export default Page;
