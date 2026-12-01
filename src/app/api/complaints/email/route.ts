import { sendEmailAsync } from "@/helpers/EmailSend";
import ConnectDbAsync from "@/lib/DbConnection";
import Complaint from "@/models/complaint.model";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { trackingId, emailType } = await request.json();

    if (!trackingId || !mongoose.Types.ObjectId.isValid(trackingId)) {
      return NextResponse.json(
        { success: false, message: "Invalid tracking id." },
        { status: 400 }
      );
    }

    if (emailType !== "Tracking") {
      return NextResponse.json(
        { success: false, message: "Unsupported email type." },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    const complaint = await Complaint.findById(trackingId).select("email");

    if (!complaint) {
      return NextResponse.json(
        { success: false, message: "Complaint not found." },
        { status: 404 }
      );
    }

    await sendEmailAsync({
      userEmail: complaint.email,
      emailType: "Tracking",
      trackingId
    });

    return NextResponse.json(
      { success: true, message: "Tracking email sent successfully." },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to send the email right now." },
      { status: 500 }
    );
  }
}
