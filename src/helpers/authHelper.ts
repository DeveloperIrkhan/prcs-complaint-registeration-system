import bcrypt from "bcrypt";

export async function hashingPassword(password: string) {
  const salt = 10;
  return bcrypt.hash(password, salt);
}
