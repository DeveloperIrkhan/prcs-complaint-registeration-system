import { comparePassword } from "@/helpers/ComparePassword";
import { hashingPassword } from "@/helpers/authHelper";
import { generateTemporaryPassword } from "@/lib/password";
import User from "@/models/user.model";

export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export async function authenticateUser(email: string, password: string) {
  const user = await User.findOne({ email: email.trim().toLowerCase() });

  if (!user) {
    throw new AuthError("Invalid email or password.", 401);
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new AuthError("Invalid email or password.", 401);
  }

  if (user.isActive === false) {
    throw new AuthError(
      "Your account is not active yet. Please contact an administrator.",
      403
    );
  }

  return user;
}

export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AuthError("User not found.", 404);
  }

  const isPasswordValid = await comparePassword(currentPassword, user.password);

  if (!isPasswordValid) {
    throw new AuthError("Your current password is incorrect.", 400);
  }

  const isSamePassword = await comparePassword(newPassword, user.password);

  if (isSamePassword) {
    throw new AuthError(
      "Choose a password that is different from your current password.",
      400
    );
  }

  user.password = await hashingPassword(newPassword);
  user.mustChangePassword = false;
  await user.save();

  return user;
}

export async function resetUserPassword(userId: string) {
  const user = await User.findById(userId);

  if (!user) {
    throw new AuthError("User not found.", 404);
  }

  const temporaryPassword = generateTemporaryPassword();

  user.password = await hashingPassword(temporaryPassword);
  user.mustChangePassword = true;
  user.refreshToken = undefined;
  await user.save();

  return { user, temporaryPassword };
}
