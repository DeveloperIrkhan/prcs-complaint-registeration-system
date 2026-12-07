import ConnectDbAsync from "@/lib/DbConnection";
import type { SessionUser, TeamMember } from "@/lib/types";
import User from "@/models/user.model";

type LeanUser = {
  _id: unknown;
  name: string;
  email?: string;
  phone?: string;
  designation?: string;
  department?: string;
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
    designation: user.designation,
    department: user.department,
    role: user.role ?? "employee",
    isActive: Boolean(user.isActive)
  };
}

export function serializeSessionUser(user: LeanUser): SessionUser {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email ?? "",
    phone: user.phone,
    designation: user.designation,
    department: user.department,
    role: user.role ?? "employee",
    isActive: Boolean(user.isActive),
    mustChangePassword: Boolean(user.mustChangePassword)
  };
}

export async function getTeamMembers(role: string): Promise<TeamMember[]> {
  await ConnectDbAsync();

  const fields =
    role === "admin"
      ? "name email phone designation department role isActive"
      : "name designation department role isActive";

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
    .select(
      "name email phone designation department role isActive mustChangePassword"
    )
    .lean()) as LeanUser | null;

  return user ? serializeSessionUser(user) : null;
}

export async function countAdmins() {
  await ConnectDbAsync();

  return User.countDocuments({ role: "admin" });
}
