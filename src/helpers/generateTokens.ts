import User from "@/models/user.model";
import jwt, { SignOptions } from "jsonwebtoken";

function createAccessToken(
  id: string,
  role: string,
  mustChangePassword: boolean,
  name?: string,
  email?: string,
  designation?: string,
  department?: string
) {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) throw new Error("ACCESS_TOKEN_SECRET is not defined");

  const options: SignOptions = { expiresIn: "7h" };
  return jwt.sign(
    { id, role, mustChangePassword, name, email, designation, department },
    secret,
    options
  );
}

function createRefreshToken(id: string) {
  const secret = process.env.REFRESH_TOKEN_SECRET;
  if (!secret) throw new Error("REFRESH_TOKEN_SECRET is not defined");

  const options: SignOptions = { expiresIn: "3d" };
  return jwt.sign({ id }, secret, options);
}

type TokenUser = {
  id: string;
  role: string;
  mustChangePassword?: boolean;
  name?: string;
  email?: string;
  designation?: string;
  department?: string;
};

/**
 * Build the token pair from data already loaded from the database. Use this in
 * sign-in and password-change flows so we do not fetch the user twice.
 */
export function createTokens(user: TokenUser) {
  return {
    accessToken: createAccessToken(
      user.id,
      user.role,
      Boolean(user.mustChangePassword),
      user.name,
      user.email,
      user.designation,
      user.department
    ),
    refreshToken: createRefreshToken(user.id)
  };
}

export async function generateTokens(id: string) {
  const user = await User.findById(id);
  if (!user) throw new Error("User not found");

  const tokens = createTokens({
    id: user._id.toString(),
    role: user.role,
    mustChangePassword: Boolean(user.mustChangePassword),
    name: user.name,
    email: user.email,
    designation: user.designation,
    department: user.department
  });

  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  return tokens;
}
