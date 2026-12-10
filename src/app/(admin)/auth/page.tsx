import Auth from "@/components/Admin/Auth";
import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Staff Sign In",
  description: "Sign in to the IHRA IT Support Management System."
};

type PageProps = {
  searchParams: Promise<{ redirect_url?: string | string[] }>;
};

const Page = async ({ searchParams }: PageProps) => {
  const params = await searchParams;
  const redirectUrl =
    typeof params.redirect_url === "string" ? params.redirect_url : undefined;

  return <Auth redirectUrl={redirectUrl} />;
};

export default Page;
