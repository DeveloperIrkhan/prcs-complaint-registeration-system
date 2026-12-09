import { getAuthUser, unauthorized } from "@/lib/auth";
import ConnectDbAsync from "@/lib/DbConnection";
import {
  complaintRegistrationSchema,
  firstValidationError
} from "@/lib/validation";
import Complaint from "@/models/complaint.model";
import { getAppSettings } from "@/services/settings.service";
import { getSessionUserById } from "@/services/users.service";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);

    if (!authUser) return unauthorized();

    const user = await getSessionUserById(authUser.id);

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, message: "Your account is not available." },
        { status: 403 }
      );
    }

    if (!user.department) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Your profile is missing a department. Ask an administrator to complete your profile."
        },
        { status: 400 }
      );
    }

    const formData = await request.formData();

    const parsed = complaintRegistrationSchema.safeParse({
      name: user.name,
      email: user.email,
      phone: user.phone,
      designation: user.designation,
      department: user.department,
      complaint: String(formData.get("complaint") ?? ""),
      complaintType: formData.get("complaintType")
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: firstValidationError(parsed.error) },
        { status: 400 }
      );
    }

    const settings = await getAppSettings();
    const enabledType = settings.complaintTypes.find(
      (type) => type.enabled && type.id === parsed.data.complaintType
    );

    if (!enabledType) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected complaint type is not available. Please choose another type."
        },
        { status: 400 }
      );
    }

    await ConnectDbAsync();

    const newComplaint = await Complaint.create({
      ...parsed.data,
      complaintType: enabledType.id
    });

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
