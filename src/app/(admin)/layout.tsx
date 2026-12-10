import type { Metadata } from "next";
import "@/app/globals.css";
import { ToastContainer } from "react-toastify";
import React from "react";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel",
    template: "%s | IHRA IT Support Management System"
  },
  description:
    "Administration panel for the IHRA IT Support Management System.",
  icons: {
    icon: "/favicon.ico"
  },
  keywords: [
    "IHRA IT Support Management System",
    "Islamabad Healthcare Regulatory Authority",
    "complaint management",
    "IT support management",
    "healthcare complaints"
  ],
  authors: [{ name: "IHRA" }],
  creator: "IHRA",
  publisher: "IHRA"
};

export default function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <ToastContainer autoClose={3000} position="top-center" />
      <main>{children}</main>
    </div>
  );
}
