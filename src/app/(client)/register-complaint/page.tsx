import ComplaintRegistration from "@/components/Client-Components/ComplaintRegistration";
import { getSessionUser } from "@/lib/auth";
import { getEnabledComplaintTypes } from "@/lib/appSettings";
import { getAppSettings } from "@/services/settings.service";
import { getSessionUserById } from "@/services/users.service";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import React from "react";

export const metadata: Metadata = {
  title: "Register a complaint | IHRA",
  description:
    "Submit a complaint to the Islamabad Healthcare Regulatory Authority and receive a tracking ID."
};

const Page = async () => {
  const session = await getSessionUser();

  if (!session) {
    redirect("/auth?redirect_url=%2Fregister-complaint");
  }

  const user = await getSessionUserById(session.id);

  if (!user) {
    redirect("/auth?redirect_url=%2Fregister-complaint");
  }

  if (!user.isActive) {
    redirect("/auth");
  }

  if (user.mustChangePassword) {
    redirect("/change-password?redirect_url=%2Fregister-complaint");
  }

  const settings = await getAppSettings();
  const complaintTypes = getEnabledComplaintTypes(settings);

  return <ComplaintRegistration user={user} complaintTypes={complaintTypes} />;
};

export default Page;
