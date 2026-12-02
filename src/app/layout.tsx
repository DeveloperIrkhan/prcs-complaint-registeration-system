import type { Metadata } from "next";
import "./globals.css";
import React from "react";

export const metadata: Metadata = {
  title: {
    default: "IHRA Complaint Portal",
    template: "%s | IHRA"
  },
  description:
    "Register and track complaints with the Islamabad Healthcare Regulatory Authority.",
  applicationName: "IHRA Complaint Portal"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* Some browser extensions (e.g. Grammarly) inject attributes into the
          body before React hydrates, which otherwise causes a hydration
          mismatch warning. */}
      <body suppressHydrationWarning>
        <div className="relative flex min-h-screen w-full flex-col">
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
