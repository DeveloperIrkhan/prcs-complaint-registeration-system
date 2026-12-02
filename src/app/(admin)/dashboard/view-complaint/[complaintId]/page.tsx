import ComplaintDetail from "@/components/Admin/ComplaintDetail";
import { getSessionUser } from "@/lib/auth";
import {
  findComplaintById,
  getConversation
} from "@/services/complaints.service";
import { getTeamMembers } from "@/services/users.service";
import { notFound, redirect } from "next/navigation";
import React from "react";

const Page = async ({
  params
}: {
  params: Promise<{ complaintId: string }>;
}) => {
  const session = await getSessionUser();

  if (!session) redirect("/auth");

  const { complaintId } = await params;

  const complaint = await findComplaintById(complaintId);

  if (!complaint) notFound();

  if (session.role !== "admin" && complaint.assignedTo !== session.id) {
    notFound();
  }

  const [members, conversation] = await Promise.all([
    getTeamMembers(session.role),
    getConversation(complaint._id)
  ]);

  return (
    <ComplaintDetail
      complaint={complaint}
      members={members}
      conversation={conversation}
    />
  );
};

export default Page;
