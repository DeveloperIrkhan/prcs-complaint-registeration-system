import ConnectDbAsync from "@/lib/DbConnection";
import {
  complaintRegistrationSchema,
  firstValidationError
} from "@/lib/validation";
import Complaint from "@/models/complaint.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const parsed = complaintRegistrationSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      designation: String(formData.get("designation") ?? ""),
      department: String(formData.get("department") ?? ""),
      complaint: String(formData.get("complaint") ?? ""),
      complaintType: formData.get("complaintType")
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: firstValidationError(parsed.error) },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    const newComplaint = await Complaint.create(parsed.data);

    return NextResponse.json(
      {
        success: true,
        message: "Complaint registered successfully.",
        complaint: {
          _id: newComplaint._id,
          complaintStatus: newComplaint.complaintStatus,
          registrationTime: newComplaint.registrationTime
        }
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to register the complaint right now." },
      { status: 500 }
    );
  }
}
