import { forbidden, getAuthUser, unauthorized } from "@/lib/auth";
import ConnectDbAsync from "@/lib/DbConnection";
import Complaint from "@/models/complaint.model";
import Message from "@/models/messages.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ complaintId: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) return unauthorized();

    const { complaintId } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(complaintId)) {
      return NextResponse.json(
        { success: false, message: "Invalid complaint id.", conversation: null },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    const complaint = await Complaint.findById(complaintId).select("assignedTo");

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint not found.", conversation: null },
        { status: 404 }
      );
    }

    const isOwner = complaint.assignedTo?.toString() === authUser.id;

    if (authUser.role !== "admin" && !isOwner) {
      return forbidden();
    }

    const conversation = await Message.findOne({ complaintId }).lean();

    return NextResponse.json(
      {
        success: true,
        conversation: conversation ?? null,
        message: "Messages fetched successfully."
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to load messages.", conversation: null },
      { status: 500 }
    );
  }
}
