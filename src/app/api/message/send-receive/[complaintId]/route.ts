import { SenderType } from "@/enums/SenderType";
import { forbidden, getAuthUser, unauthorized } from "@/lib/auth";
import ConnectDbAsync from "@/lib/DbConnection";
import Complaint from "@/models/complaint.model";
import Message from "@/models/messages.model";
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

    const { message } = await request.json();

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { success: false, message: "Message cannot be empty." },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    const complaint = await Complaint.findById(complaintId).select("assignedTo");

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

    const sender =
      authUser.role === "admin" ? SenderType.isAdmin : SenderType.isTechnician;

    const conversation =
      (await Message.findOne({ complaintId })) ??
      (await Message.create({ complaintId, complaintMessage: [] }));

    conversation.complaintMessage.push({
      message: message.trim(),
      sender,
      isRead: false
    });

    await conversation.save();

    return NextResponse.json(
      { success: true, message: "Message sent.", conversation },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to send the message." },
      { status: 500 }
    );
  }
}
