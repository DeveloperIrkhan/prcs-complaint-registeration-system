import type { Metadata } from "next";
import "@/app/globals.css";
import { ToastContainer } from "react-toastify";
import React from "react";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel",
    template: "%s | IHRA Admin"
  },
  description:
    "Complaint management panel for the Islamabad Healthcare Regulatory Authority.",
  icons: {
    icon: "/favicon.ico"
  },
  keywords: [
    "IHRA complaint system",
    "Islamabad Healthcare Regulatory Authority",
    "complaint management",
    "online complaint portal",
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
