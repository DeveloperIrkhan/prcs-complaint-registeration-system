import type { Metadata } from "next";
import "./globals.css";
import StoreProvider from "@/store/StoreProvider";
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
      <body>
        <StoreProvider>
          <div className="relative flex min-h-screen w-full flex-col">
            <main className="flex-1">{children}</main>
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
