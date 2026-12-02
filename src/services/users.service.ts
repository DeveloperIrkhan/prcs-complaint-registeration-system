import ConnectDbAsync from "@/lib/DbConnection";
import type { SessionUser, TeamMember } from "@/lib/types";
import User from "@/models/user.model";

type LeanUser = {
  _id: unknown;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  isActive?: boolean;
  mustChangePassword?: boolean;
};

function serializeTeamMember(user: LeanUser): TeamMember {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role ?? "technician",
    isActive: Boolean(user.isActive)
  };
}

function serializeSessionUser(user: LeanUser): SessionUser {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email ?? "",
    phone: user.phone,
    role: user.role ?? "technician",
    isActive: Boolean(user.isActive),
    mustChangePassword: Boolean(user.mustChangePassword)
  };
}

export async function getTeamMembers(role: string): Promise<TeamMember[]> {
  await ConnectDbAsync();

  const fields =
    role === "admin" ? "name email phone role isActive" : "name role";

  const users = (await User.find({})
    .select(fields)
    .sort({ name: 1 })
    .lean()) as unknown as LeanUser[];

  return users.map(serializeTeamMember);
}

export async function getSessionUserById(
  userId: string
): Promise<SessionUser | null> {
  await ConnectDbAsync();

  const user = (await User.findById(userId)
    .select("name email phone role isActive mustChangePassword")
    .lean()) as LeanUser | null;

  return user ? serializeSessionUser(user) : null;
}
