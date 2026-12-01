import ConnectDbAsync from "@/lib/DbConnection";
import Complaint from "@/models/complaint.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

const publicFields =
  "name email complaint complaintType priority complaintStatus assignedTo registrationTime updatedAt";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ trackingId: string }> }
) {
  try {
    const { trackingId } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(trackingId)) {
      return NextResponse.json(
        { success: false, message: "Complaint id does not match any record." },
        { status: 404 }
      );
    }

    await ConnectDbAsync();

    const complaint = await Complaint.findById(trackingId)
      .select(publicFields)
      .lean();

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint id does not match any record." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Complaint found successfully.",
        registeredComplaint: complaint
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to load the complaint." },
      { status: 500 }
    );
  }
}
