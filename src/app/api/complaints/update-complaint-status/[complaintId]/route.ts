import { complaintStatus } from "@/enums/complaintStatus";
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

    const { complaintId } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(complaintId)) {
      return NextResponse.json(
        { success: false, message: "Invalid complaint id." },
        { status: 400 }
      );
    }

    const { complaintStatus: nextStatus } = await request.json();

    if (!Object.values(complaintStatus).includes(nextStatus)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid status." },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    const complaint = await Complaint.findById(complaintId);

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint not found." },
        { status: 404 }
      );
    }

    const isOwner = complaint.assignedTo?.toString() === authUser.id;

    if (authUser.role !== "admin" && !isOwner) {
      return forbidden();
    }

    complaint.complaintStatus = nextStatus;
    complaint.completionTime =
      nextStatus === complaintStatus.resolved || nextStatus === complaintStatus.closed
        ? new Date()
        : null;

    await complaint.save();

    return NextResponse.json(
      { success: true, message: "Complaint status updated.", complaint },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to update the complaint status." },
      { status: 500 }
    );
  }
}
