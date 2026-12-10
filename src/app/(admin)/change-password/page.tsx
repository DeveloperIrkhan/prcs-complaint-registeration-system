import ChangePassword from "@/components/Admin/ChangePassword";
import { getSessionUser, toSessionUser } from "@/lib/auth";
import { getSessionUserById } from "@/services/users.service";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import React from "react";

export const metadata: Metadata = {
  title: "Change Password",
  description: "Update your IHRA IT Support Management System password."
};

type PageProps = {
  searchParams: Promise<{ redirect_url?: string | string[] }>;
};

const Page = async ({ searchParams }: PageProps) => {
  const params = await searchParams;
  const redirectUrl =
    typeof params.redirect_url === "string" ? params.redirect_url : undefined;

  const session = await getSessionUser({ allowPendingPassword: true });

  if (!session) redirect("/auth");

  const user = session.name
    ? toSessionUser(session)
    : await getSessionUserById(session.id);

  if (!user) redirect("/auth");

  return <ChangePassword user={user} redirectUrl={redirectUrl} />;
};

export default Page;
