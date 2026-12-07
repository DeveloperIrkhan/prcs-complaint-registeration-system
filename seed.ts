import { userRole } from "@/enums/userRole";
import { hashingPassword } from "@/helpers/authHelper";
import ConnectDbAsync from "@/lib/DbConnection";
import User from "@/models/user.model";

const fallbackEmail = "superadmin-ams@ihra.gov.pk";
const fallbackPassword = "Ihra@123";

export async function seedDefaultAdmin() {
  await ConnectDbAsync();

  const email = (process.env.SEED_ADMIN_EMAIL?.trim() || fallbackEmail).toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD?.trim() || fallbackPassword;
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Super Admin";

  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    return { created: false, email };
  }

  await User.create({
    name,
    email,
    password: await hashingPassword(password),
    designation: process.env.SEED_ADMIN_DESIGNATION?.trim() || "Administrator",
    department: process.env.SEED_ADMIN_DEPARTMENT?.trim() || "Information Technology",
    role: userRole.isAdmin,
    isActive: true,
    mustChangePassword: true
  });

  return { created: true, email };
}
