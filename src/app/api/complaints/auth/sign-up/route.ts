import { NextResponse } from "next/server";

/**
 * Public sign-up is disabled. Employee accounts are created by an administrator
 * from the employee directory.
 */
export async function POST() {
  return NextResponse.json(
    {
      success: false,
      message:
        "Public sign-up is disabled. Ask an administrator to create your account."
    },
    { status: 403 }
  );
}
