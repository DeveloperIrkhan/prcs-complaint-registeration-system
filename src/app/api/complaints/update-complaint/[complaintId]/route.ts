import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintPriority } from "@/enums/complaintPriority";
import { forbidden, getAuthUser, unauthorized } from "@/lib/auth";
import ConnectDbAsync from "@/lib/DbConnection";
import Complaint from "@/models/complaint.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ complaintId: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) return unauthorized();
    if (authUser.role !== "admin") return forbidden();

    const { complaintId } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(complaintId)) {
      return NextResponse.json(
        { success: false, message: "Invalid complaint id." },
        { status: 400 }
      );
    }

    const { priority, assignedTo } = await request.json();

    if (!Object.values(complaintPriority).includes(priority)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid priority." },
        { status: 400 }
      );
    }

    if (assignedTo && !mongoose.Types.ObjectId.isValid(assignedTo)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid team member." },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    const existing = await Complaint.findById(complaintId)
      .select("approvalStatus")
      .lean<{ approvalStatus?: complaintApprovalStatus } | null>();

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Complaint not found." },
        { status: 404 }
      );
    }

    if (
      (existing.approvalStatus ?? complaintApprovalStatus.pending) !==
      complaintApprovalStatus.approved
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Approve this complaint before assigning a priority or team member."
        },
        { status: 400 }
      );
    }

    const complaint = await Complaint.findByIdAndUpdate(
      complaintId,
      { priority, assignedTo: assignedTo || null },
      { new: true }
    );

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Complaint updated successfully.", complaint },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to update the complaint." },
      { status: 500 }
    );
  }
}
