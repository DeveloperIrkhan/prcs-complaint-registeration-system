import UserListComponent from "@/components/Admin/UserListComponent";
import SectionHeading from "@/components/ui/SectionHeading";
import React from "react";

const Page = () => {
  return (
    <div className="px-1 py-2">
      <SectionHeading
        title="Team Members"
        lineColor="bg-green-800"
        subtitle="Activate accounts, manage access and reset passwords for the complaint team."
        subtitleColor="text-gray-600"
        textColor="text-green-800"
      />

      <UserListComponent />
    </div>
  );
};

export default Page;
