import ComplaintRegistration from "@/components/Client-Components/ComplaintRegistration";
import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Register a complaint | IHRA",
  description:
    "Submit a healthcare complaint to the Islamabad Healthcare Regulatory Authority and receive a tracking ID."
};

const Page = () => {
  return <ComplaintRegistration />;
};

export default Page;
