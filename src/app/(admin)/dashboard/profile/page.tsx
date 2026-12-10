import ProfileForm from "@/components/Profile/ProfileForm";
import SectionHeading from "@/components/ui/SectionHeading";
import { getSessionUser } from "@/lib/auth";
import { getSessionUserById } from "@/services/users.service";
import { redirect } from "next/navigation";
import React from "react";

const Page = async () => {
  const session = await getSessionUser();

  if (!session) redirect("/auth");

  const user = await getSessionUserById(session.id);

  if (!user) redirect("/auth");

  return (
    <div className="px-1 py-2">
      <SectionHeading
        title="My Profile"
        lineColor="bg-green-800"
        subtitle="View and update your personal information."
        subtitleColor="text-gray-600"
        textColor="text-green-800"
      />
      <ProfileForm user={user} />
    </div>
  );
};

export default Page;
