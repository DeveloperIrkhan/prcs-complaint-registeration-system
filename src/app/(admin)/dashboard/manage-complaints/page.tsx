import ComplaintsTable from "@/components/Admin/ComplaintsTable";
import SectionHeading from "@/components/ui/SectionHeading";
import { getSessionUser } from "@/lib/auth";
import { listComplaints } from "@/services/complaints.service";
import { getTeamMembers } from "@/services/users.service";
import { redirect } from "next/navigation";
import React, { Suspense } from "react";

const Page = async () => {
  const session = await getSessionUser();

  if (!session) redirect("/auth");

  const [complaints, members] = await Promise.all([
    listComplaints(session),
    getTeamMembers(session.role)
  ]);

  return (
    <div className="flex h-full w-full flex-col px-1 py-2">
      <SectionHeading
        title="Manage Complaints"
        lineColor="bg-green-800"
        subtitle="Approve or reject new complaints, then set priority and assign approved complaints to your team."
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
        <ComplaintsTable complaints={complaints} members={members} />
      </Suspense>
    </div>
  );
};

export default Page;
