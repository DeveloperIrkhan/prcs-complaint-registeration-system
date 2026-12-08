import AuditLogs from "@/components/Admin/AuditLogs";
import SectionHeading from "@/components/ui/SectionHeading";
import { getSessionUser } from "@/lib/auth";
import { listComplaints } from "@/services/complaints.service";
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

  return (
    <div className="flex h-full w-full flex-col px-1 py-2">
      <SectionHeading
        title="Audit Logs"
        lineColor="bg-green-800"
        subtitle="Track complaint volume, approvals, technician handling, and SLA performance."
        subtitleColor="text-gray-600"
        textColor="text-green-800"
      />

      <Suspense
        fallback={
          <p className="py-10 text-center text-sm text-gray-500">
            Loading audit logs...
          </p>
        }
      >
        <AuditLogs complaints={complaints} members={members} settings={settings} />
      </Suspense>
    </div>
  );
};

export default Page;
