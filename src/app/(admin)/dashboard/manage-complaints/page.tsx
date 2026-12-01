"use client";
import ComplaintsTable from "@/components/Admin/ComplaintsTable";
import SectionHeading from "@/components/ui/SectionHeading";
import { useComplaintStore } from "@/features/store";
import React from "react";

const Page = () => {
  const { complaints } = useComplaintStore();

  return (
    <div className="flex h-full w-full flex-col px-1 py-2">
      <SectionHeading
        title="Manage Complaints"
        lineColor="bg-green-800"
        subtitle="Review, assign and follow up on every registered complaint."
        subtitleColor="text-gray-600"
        textColor="text-green-800"
      />

      <ComplaintsTable complaints={complaints} />
    </div>
  );
};

export default Page;
