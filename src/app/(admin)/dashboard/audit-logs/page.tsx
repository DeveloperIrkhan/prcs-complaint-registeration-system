import AuditLogs from "@/components/Admin/AuditLogs";
import SectionHeading from "@/components/ui/SectionHeading";
import { getSessionUser } from "@/lib/auth";
import { getConversationsFor, listComplaints } from "@/services/complaints.service";
import { getAppSettings } from "@/services/settings.service";
import { getTeamMembers } from "@/services/users.service";
import { redirect } from "next/navigation";
import React, { Suspense } from "react";

const Page = async () => {
  const session = await getSessionUser();

  if (!session) redirect("/auth");
  if (session.role !== "admin") redirect("/user-dashboard");

  const [complaints, members, settings] = await Promise.all([
    listComplaints(session),
    getTeamMembers(session.role),
    getAppSettings()
  ]);
  const conversations = await getConversationsFor(complaints.map((c) => c._id));

  return (
    <div className="flex h-full w-full flex-col px-1 py-2">
      <SectionHeading
        title="Reports"
        lineColor="bg-green-800"
        subtitle="Track complaint volume, approvals, technician handling, SLA performance, and print complaint reports."
        subtitleColor="text-gray-600"
        textColor="text-green-800"
      />

      <Suspense
        fallback={
          <p className="py-10 text-center text-sm text-gray-500">
            Loading reports...
          </p>
        }
      >
        <AuditLogs
          complaints={complaints}
          members={members}
          settings={settings}
          conversations={conversations}
        />
      </Suspense>
    </div>
  );
};

export default Page;
