import type { Metadata } from "next";
import SideBarComponent from "@/components/Admin/SideBarComponent";
import Container from "@/components/ui/Container";
import PageTitle from "@/components/ui/PageTitle";
import UserLoginButton from "@/components/UserLoginButton";
import { getSessionUser, toSessionUser } from "@/lib/auth";
import { getSessionUserById } from "@/services/users.service";
import { redirect } from "next/navigation";
import React from "react";

export const metadata: Metadata = {
  title: "Support Staff Dashboard",
  description: "View and update the complaints assigned to you.",
  icons: {
    icon: "/favicon.ico"
  }
};

export default async function TechnicianLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionUser();

  if (!session) redirect("/auth");

  const user = session.name
    ? toSessionUser(session)
    : await getSessionUserById(session.id);

  return (
    <div className="flex h-screen bg-gray-50">
      <SideBarComponent />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2 shadow-sm">
          <PageTitle className="ml-8 uppercase text-green-800 md:ml-0">
            Support Staff Dashboard
          </PageTitle>

          <UserLoginButton user={user} />
        </header>

        <main className="flex-1 overflow-y-auto p-3">
          <Container>{children}</Container>
        </main>
      </div>
    </div>
  );
}
