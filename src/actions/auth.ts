"use server";

import { createTokens } from "@/helpers/generateTokens";
import { hashingPassword } from "@/helpers/authHelper";
import { sendPasswordResetEmail } from "@/helpers/EmailSend";
import { getSessionUser, toSessionUser } from "@/lib/auth";
import {
  clearSessionCookies,
  setSessionCookies
} from "@/lib/authCookies";
import ConnectDbAsync from "@/lib/DbConnection";
import type { SessionUser } from "@/lib/types";
import {
  changePasswordSchema,
  firstValidationError,
  signInSchema,
  signUpSchema
} from "@/lib/validation";
import User from "@/models/user.model";
import {
  authenticateUser,
  AuthError,
  changeUserPassword,
  resetUserPassword
} from "@/services/auth.service";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

type LeanLoggedInUser = {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isActive?: boolean;
  mustChangePassword?: boolean;
};

function serializeLoggedInUser(user: LeanLoggedInUser): SessionUser {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: Boolean(user.isActive),
    mustChangePassword: Boolean(user.mustChangePassword)
  };
}

export async function signInAction(input: { email: string; password: string }) {
  const parsed = signInSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false as const, message: firstValidationError(parsed.error) };
  }

  try {
    await ConnectDbAsync();

    const user = await authenticateUser(parsed.data.email, parsed.data.password);

    const { accessToken, refreshToken } = createTokens({
      id: user._id.toString(),
      role: user.role,
      mustChangePassword: Boolean(user.mustChangePassword),
      name: user.name,
      email: user.email
    });

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    await setSessionCookies(accessToken, refreshToken);

    return {
      success: true as const,
      message: user.mustChangePassword
        ? "Signed in. Please set a new password to continue."
        : "Signed in successfully.",
      loggedInUser: serializeLoggedInUser(
        user as unknown as LeanLoggedInUser
      )
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false as const, message: error.message };
    }

    return {
      success: false as const,
      message: "Unable to sign in right now. Please try again."
    };
  }
}

export async function signUpAction(input: {
  name: string;
  email: string;
  phoneNo?: string;
  password: string;
}) {
  const parsed = signUpSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false as const, message: firstValidationError(parsed.error) };
  }

  try {
    const { name, email, phoneNo, password } = parsed.data;

    await ConnectDbAsync();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return {
        success: false as const,
        message: "An account with this email already exists."
      };
    }

    await User.create({
      name,
      email,
      password: await hashingPassword(password),
      phone: phoneNo ?? ""
    });

    revalidatePath("/dashboard/users/list-all-users");

    return {
      success: true as const,
      message:
        "Account created. An administrator must activate it before you can sign in."
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to create the account right now."
    };
  }
}

export async function signOutAction() {
  try {
    const session = await getSessionUser({ allowPendingPassword: true });

    if (session) {
      await ConnectDbAsync();
      await User.findByIdAndUpdate(session.id, {
        $unset: { refreshToken: "" }
      });
    }

    await clearSessionCookies();
    revalidatePath("/", "layout");

    return { success: true as const, message: "Signed out successfully." };
  } catch {
    return {
      success: false as const,
      message: "Unable to sign out right now. Please try again."
    };
  }
}

export async function changePasswordAction(input: {
  currentPassword: string;
  newPassword: string;
}) {
  const session = await getSessionUser({ allowPendingPassword: true });

  if (!session) {
    return {
      success: false as const,
      message: "Please sign in to continue."
    };
  }

  const parsed = changePasswordSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false as const, message: firstValidationError(parsed.error) };
  }

  try {
    await ConnectDbAsync();

    const user = await changeUserPassword(
      session.id,
      parsed.data.currentPassword,
      parsed.data.newPassword
    );

    const { accessToken, refreshToken } = createTokens({
      id: user._id.toString(),
      role: user.role,
      mustChangePassword: Boolean(user.mustChangePassword),
      name: user.name,
      email: user.email
    });

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    await setSessionCookies(accessToken, refreshToken);

    return {
      success: true as const,
      message: "Password updated successfully.",
      loggedInUser: serializeLoggedInUser(
        user as unknown as LeanLoggedInUser
      )
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false as const, message: error.message };
    }

    return {
      success: false as const,
      message: "Unable to update the password right now."
    };
  }
}

export async function resetUserPasswordAction(userId: string) {
  const session = await getSessionUser();

  if (!session) {
    return {
      success: false as const,
      message: "Please sign in to continue."
    };
  }

  if (session.role !== "admin") {
    return {
      success: false as const,
      message: "You are not allowed to perform this action."
    };
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { success: false as const, message: "Invalid user id." };
  }

  if (session.id === userId) {
    return {
      success: false as const,
      message: "Use the change password page to update your own password."
    };
  }

  try {
    await ConnectDbAsync();

    const { user, temporaryPassword } = await resetUserPassword(userId);

    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        temporaryPassword
      });

      revalidatePath("/dashboard/users/list-all-users");

      return {
        success: true as const,
        message: `A temporary password has been emailed to ${user.email}.`,
        temporaryPassword: undefined
      };
    } catch {
      revalidatePath("/dashboard/users/list-all-users");

      return {
        success: true as const,
        message:
          "Password reset, but the email could not be sent. Share the temporary password securely.",
        temporaryPassword
      };
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false as const, message: error.message };
    }

    return {
      success: false as const,
      message: "Unable to reset the password right now."
    };
  }
}

export async function updateUserActiveAction(
  userId: string,
  isActive: boolean
) {
  const session = await getSessionUser();

  if (!session) {
    return {
      success: false as const,
      message: "Please sign in to continue."
    };
  }

  if (session.role !== "admin") {
    return {
      success: false as const,
      message: "You are not allowed to perform this action."
    };
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { success: false as const, message: "Invalid user id." };
  }

  if (typeof isActive !== "boolean") {
    return { success: false as const, message: "Invalid account status." };
  }

  if (session.id === userId && !isActive) {
    return {
      success: false as const,
      message: "You cannot deactivate your own account."
    };
  }

  try {
    await ConnectDbAsync();

    const user = await User.findByIdAndUpdate(userId, { isActive }, { new: true });

    if (!user) {
      return { success: false as const, message: "User not found." };
    }

    revalidatePath("/dashboard/users/list-all-users");

    return {
      success: true as const,
      message: user.isActive
        ? "User activated successfully."
        : "User deactivated successfully."
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to update the user."
    };
  }
}

/**
 * Read the signed-in user from the JWT only. The public header just needs to
 * know whether someone is signed in and which dashboard to link to, so we avoid
 * a database round trip here.
 */
export async function getSessionAction(): Promise<SessionUser | null> {
  const session = await getSessionUser({ allowPendingPassword: true });

  if (!session) return null;

  return toSessionUser(session);
}
