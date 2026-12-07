import UserListComponent from "@/components/Admin/UserListComponent";
import SectionHeading from "@/components/ui/SectionHeading";
import { getSessionUser } from "@/lib/auth";
import { getTeamMembers } from "@/services/users.service";
import { redirect } from "next/navigation";
import React from "react";

const Page = async () => {
  const session = await getSessionUser();

  if (!session) redirect("/auth");

  const users = await getTeamMembers(session.role);

  return (
    <div className="px-1 py-2">
      <SectionHeading
        title="Employees"
        lineColor="bg-green-800"
        subtitle="Add or remove employees, update their profile, manage access and reset passwords."
        subtitleColor="text-gray-600"
        textColor="text-green-800"
      />

      <UserListComponent users={users} currentUserId={session.id} />
    </div>
  );
};

export default Page;
