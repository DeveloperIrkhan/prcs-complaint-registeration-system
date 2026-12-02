import ChangePassword from "@/components/Admin/ChangePassword";
import { getSessionUser, toSessionUser } from "@/lib/auth";
import { getSessionUserById } from "@/services/users.service";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import React from "react";

export const metadata: Metadata = {
  title: "Change Password",
  description: "Update your IHRA complaint portal password."
};

const Page = async () => {
  const session = await getSessionUser({ allowPendingPassword: true });

  if (!session) redirect("/auth");

  const user = session.name
    ? toSessionUser(session)
    : await getSessionUserById(session.id);

  if (!user) redirect("/auth");

  return <ChangePassword user={user} />;
};

export default Page;
