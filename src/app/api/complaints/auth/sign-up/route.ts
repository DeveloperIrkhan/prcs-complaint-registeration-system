import { hashingPassword } from "@/helpers/authHelper";
import ConnectDbAsync from "@/lib/DbConnection";
import { firstValidationError, signUpSchema } from "@/lib/validation";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const parsed = signUpSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: firstValidationError(parsed.error) },
        { status: 400 }
      );
    }

    const { name, email, phoneNo, password } = parsed.data;

    await ConnectDbAsync();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const newUser = await User.create({
      name,
      email,
      password: await hashingPassword(password),
      phone: phoneNo ?? ""
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Account created. An administrator must activate it before you can sign in.",
        user: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          isActive: newUser.isActive
        }
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to create the account right now." },
      { status: 500 }
    );
  }
}
