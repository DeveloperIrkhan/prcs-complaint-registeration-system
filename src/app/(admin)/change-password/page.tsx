import ChangePassword from "@/components/Admin/ChangePassword";
import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Change Password",
  description: "Update your IHRA complaint portal password."
};

const Page = () => {
  return <ChangePassword />;
};

export default Page;
