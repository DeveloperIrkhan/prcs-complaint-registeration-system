import type { Metadata } from "next";
import ClientHydration from "@/components/ClientHydration";
import SideBarComponent from "@/components/Admin/SideBarComponent";
import Container from "@/components/ui/Container";
import PageTitle from "@/components/ui/PageTitle";
import UserLoginButton from "@/components/UserLoginButton";
import React from "react";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage complaints and team members for IHRA.",
  icons: {
    icon: "/favicon.ico"
  }
};

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-gray-50">
      <ClientHydration />
      <SideBarComponent />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2 shadow-sm">
          <PageTitle className="ml-8 uppercase text-green-800 md:ml-0">
            Admin section
          </PageTitle>

          <UserLoginButton />
        </header>

        <main className="flex-1 overflow-y-auto p-3">
          <Container>{children}</Container>
        </main>
      </div>
    </div>
  );
}
