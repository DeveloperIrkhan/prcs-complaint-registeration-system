import SettingsForm from "@/components/Admin/SettingsForm";
import SectionHeading from "@/components/ui/SectionHeading";
import { getSessionUser } from "@/lib/auth";
import { getAppSettings } from "@/services/settings.service";
import { redirect } from "next/navigation";
import React from "react";

const Page = async () => {
  const session = await getSessionUser();

  if (!session) redirect("/auth");
  if (session.role !== "admin") redirect("/user-dashboard");

  const settings = await getAppSettings();

  return (
    <div className="flex h-full w-full flex-col px-1 py-2">
      <SectionHeading
        title="Settings"
        lineColor="bg-green-800"
        subtitle="Configure complaint SLA targets, complaint types, and notification behavior."
        subtitleColor="text-gray-600"
        textColor="text-green-800"
      />

      <SettingsForm initialSettings={settings} />
    </div>
  );
};

export default Page;
