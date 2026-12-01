import { getAuthUser, unauthorized } from "@/lib/auth";
import ConnectDbAsync from "@/lib/DbConnection";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) return unauthorized();

    await ConnectDbAsync();

    const fields =
      authUser.role === "admin" ? "name email phone role isActive" : "name role";

    const users = await User.find({}).select(fields).sort({ name: 1 }).lean();

    return NextResponse.json(
      { success: true, users, message: "Users fetched successfully." },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to load users." },
      { status: 500 }
    );
  }
}
