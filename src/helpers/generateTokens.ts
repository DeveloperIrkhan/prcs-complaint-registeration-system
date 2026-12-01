import User from "@/models/user.model";
import jwt, { SignOptions } from "jsonwebtoken";

function createAccessToken(id: string, role: string, mustChangePassword: boolean) {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) throw new Error("ACCESS_TOKEN_SECRET is not defined");

  const options: SignOptions = { expiresIn: "7h" };
  return jwt.sign({ id, role, mustChangePassword }, secret, options);
}

function createRefreshToken(id: string) {
  const secret = process.env.REFRESH_TOKEN_SECRET;
  if (!secret) throw new Error("REFRESH_TOKEN_SECRET is not defined");

  const options: SignOptions = { expiresIn: "3d" };
  return jwt.sign({ id }, secret, options);
}

export async function generateTokens(id: string) {
  const user = await User.findById(id);
  if (!user) throw new Error("User not found");

  const accessToken = createAccessToken(
    user._id.toString(),
    user.role,
    Boolean(user.mustChangePassword)
  );
  const refreshToken = createRefreshToken(user._id.toString());

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
}
