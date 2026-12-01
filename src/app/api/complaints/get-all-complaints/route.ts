import { getAuthUser, unauthorized } from "@/lib/auth";
import ConnectDbAsync from "@/lib/DbConnection";
import Complaint from "@/models/complaint.model";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) return unauthorized();

    await ConnectDbAsync();

    const filter =
      authUser.role === "admin" ? {} : { assignedTo: authUser.id };

    const complaints = await Complaint.find(filter).sort({ createdAt: -1 }).lean();

    return NextResponse.json(
      { success: true, complaints, message: "Complaints fetched successfully." },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to load complaints." },
      { status: 500 }
    );
  }
}
