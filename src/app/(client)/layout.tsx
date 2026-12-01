import type { Metadata } from "next";
import { ToastContainer } from "react-toastify";
import React from "react";

export const metadata: Metadata = {
  title: "Complaint Portal",
  description:
    "Register a complaint or track an existing complaint with the Islamabad Healthcare Regulatory Authority."
};

export default function ClientLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col font-mona-sans">
      <ToastContainer position="top-center" autoClose={3000} />
      {children}
    </div>
  );
}
