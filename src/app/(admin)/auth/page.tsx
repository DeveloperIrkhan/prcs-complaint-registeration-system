import Auth from "@/components/Admin/Auth";
import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Staff Sign In",
  description: "Sign in to the IHRA complaint management portal."
};

const Page = () => {
  return <Auth />;
};

export default Page;
