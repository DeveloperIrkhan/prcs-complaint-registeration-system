"use server";

import { createTokens } from "@/helpers/generateTokens";
import { hashingPassword } from "@/helpers/authHelper";
import {
  sendEmployeeWelcomeEmail,
  sendPasswordResetEmail
} from "@/helpers/EmailSend";
import { getSessionUser, toSessionUser } from "@/lib/auth";
import {
  clearSessionCookies,
  setSessionCookies
} from "@/lib/authCookies";
import ConnectDbAsync from "@/lib/DbConnection";
import { generateTemporaryPassword } from "@/lib/password";
import type { SessionUser } from "@/lib/types";
import {
  changePasswordSchema,
  employeeSchema,
  firstValidationError,
  profileUpdateSchema,
  signInSchema
} from "@/lib/validation";
import Complaint from "@/models/complaint.model";
import User from "@/models/user.model";
import {
  authenticateUser,
  AuthError,
  changeUserPassword,
  resetUserPassword
} from "@/services/auth.service";
import { countAdmins } from "@/services/users.service";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

type LeanLoggedInUser = {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  department?: string;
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
    designation: user.designation,
    department: user.department,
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
      email: user.email,
      designation: user.designation,
      department: user.department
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

export async function signUpAction() {
  // Public sign-up is disabled: employee accounts are created by an administrator.
  return {
    success: false as const,
    message:
      "Public sign-up is disabled. Ask an administrator to create your account."
  };
}

export async function createEmployeeAction(input: {
  name: string;
  email: string;
  phone?: string;
  designation: string;
  department: string;
  role: string;
}) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  if (session.role !== "admin") {
    return {
      success: false as const,
      message: "You are not allowed to perform this action."
    };
  }

  const parsed = employeeSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false as const, message: firstValidationError(parsed.error) };
  }

  try {
    await ConnectDbAsync();

    const existingUser = await User.findOne({ email: parsed.data.email });

    if (existingUser) {
      return {
        success: false as const,
        message: "An account with this email already exists."
      };
    }

    const temporaryPassword = generateTemporaryPassword();

    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? "",
      designation: parsed.data.designation,
      department: parsed.data.department,
      role: parsed.data.role,
      password: await hashingPassword(temporaryPassword),
      isActive: true,
      mustChangePassword: true
    });

    revalidatePath("/dashboard/users/list-all-users");

    let emailSent = true;

    try {
      await sendEmployeeWelcomeEmail({
        to: user.email,
        name: user.name,
        temporaryPassword
      });
    } catch {
      emailSent = false;
    }

    return {
      success: true as const,
      message: emailSent
        ? `Employee created. A temporary password was emailed to ${user.email}.`
        : "Employee created, but the welcome email could not be sent. Share the temporary password manually.",
      employee: serializeLoggedInUser(user as unknown as LeanLoggedInUser),
      temporaryPassword,
      emailSent
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to create the employee right now."
    };
  }
}

export async function updateEmployeeAction(input: {
  employeeId: string;
  name: string;
  email: string;
  phone?: string;
  designation: string;
  department: string;
  role: string;
}) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  if (session.role !== "admin") {
    return {
      success: false as const,
      message: "You are not allowed to perform this action."
    };
  }

  if (!mongoose.Types.ObjectId.isValid(input.employeeId)) {
    return { success: false as const, message: "Invalid employee id." };
  }

  const parsed = employeeSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false as const, message: firstValidationError(parsed.error) };
  }

  try {
    await ConnectDbAsync();

    const user = await User.findById(input.employeeId);

    if (!user) {
      return { success: false as const, message: "Employee not found." };
    }

    const duplicate = await User.findOne({
      email: parsed.data.email,
      _id: { $ne: user._id }
    });

    if (duplicate) {
      return {
        success: false as const,
        message: "Another employee already uses this email address."
      };
    }

    if (session.id === input.employeeId && parsed.data.role !== "admin") {
      return {
        success: false as const,
        message: "You cannot remove your own administrator access."
      };
    }

    if (user.role === "admin" && parsed.data.role !== "admin") {
      const admins = await countAdmins();

      if (admins <= 1) {
        return {
          success: false as const,
          message: "At least one administrator account must remain."
        };
      }
    }

    user.name = parsed.data.name;
    user.email = parsed.data.email;
    user.phone = parsed.data.phone ?? "";
    user.designation = parsed.data.designation;
    user.department = parsed.data.department;
    user.role = parsed.data.role;

    await user.save({ validateBeforeSave: false });

    revalidatePath("/dashboard/users/list-all-users");

    return {
      success: true as const,
      message: "Employee updated successfully.",
      employee: serializeLoggedInUser(user as unknown as LeanLoggedInUser)
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to update the employee right now."
    };
  }
}

export async function deleteEmployeeAction(userId: string) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  if (session.role !== "admin") {
    return {
      success: false as const,
      message: "You are not allowed to perform this action."
    };
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { success: false as const, message: "Invalid employee id." };
  }

  if (session.id === userId) {
    return {
      success: false as const,
      message: "You cannot delete your own account."
    };
  }

  try {
    await ConnectDbAsync();

    const user = await User.findById(userId);

    if (!user) {
      return { success: false as const, message: "Employee not found." };
    }

    if (user.role === "admin") {
      const admins = await countAdmins();

      if (admins <= 1) {
        return {
          success: false as const,
          message: "At least one administrator account must remain."
        };
      }
    }

    // Keep complaints but free them from the deleted assignee.
    await Complaint.updateMany(
      { assignedTo: user._id },
      { $set: { assignedTo: null } }
    );

    await User.findByIdAndDelete(userId);

    revalidatePath("/dashboard/users/list-all-users");
    revalidatePath("/dashboard/manage-complaints");

    return {
      success: true as const,
      message: `${user.name} has been deleted.`
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to delete the employee right now."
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
      email: user.email,
      designation: user.designation,
      department: user.department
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

export async function updateMyProfileAction(input: {
  name: string;
  phone?: string;
  designation?: string;
  department?: string;
}) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  const parsed = profileUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return { success: false as const, message: firstValidationError(parsed.error) };
  }

  try {
    await ConnectDbAsync();

    const user = await User.findById(session.id);

    if (!user) {
      return { success: false as const, message: "Account not found." };
    }

    user.name = parsed.data.name;
    user.phone = parsed.data.phone?.trim() ?? "";
    user.designation = parsed.data.designation?.trim() ?? "";
    user.department = parsed.data.department?.trim() ?? "";

    await user.save({ validateBeforeSave: false });

    const { accessToken, refreshToken } = createTokens({
      id: user._id.toString(),
      role: user.role,
      mustChangePassword: Boolean(user.mustChangePassword),
      name: user.name,
      email: user.email,
      designation: user.designation,
      department: user.department
    });

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    await setSessionCookies(accessToken, refreshToken);

    revalidatePath("/dashboard/profile");
    revalidatePath("/user-dashboard/profile");
    revalidatePath("/dashboard", "layout");
    revalidatePath("/user-dashboard", "layout");

    return {
      success: true as const,
      message: "Profile updated successfully.",
      user: serializeLoggedInUser(user as unknown as LeanLoggedInUser)
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to update profile right now."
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
