import { userRole } from "@/enums/userRole";
import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address."));

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .regex(/[A-Z]/, "Password must include an uppercase letter.")
  .regex(/[a-z]/, "Password must include a lowercase letter.")
  .regex(/[0-9]/, "Password must include a number.")
  .regex(/[^A-Za-z0-9]/, "Password must include a special character.");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required.")
});

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "Name is too long."),
  email: emailSchema,
  phoneNo: z.string().trim().max(30, "Phone number is too long.").optional(),
  password: passwordSchema
});

export const employeeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter the employee's full name.")
    .max(80, "Name is too long."),
  email: emailSchema,
  phone: z.string().trim().max(30, "Phone number is too long.").optional(),
  designation: z
    .string()
    .trim()
    .min(2, "Enter the employee's designation.")
    .max(80, "Designation is too long."),
  department: z
    .string()
    .trim()
    .min(2, "Enter the employee's department.")
    .max(80, "Department is too long."),
  role: z.nativeEnum(userRole, { error: "Select a valid role." })
});

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "Name is too long."),
  phone: z.string().trim().max(30, "Phone number is too long.").optional().or(z.literal("")),
  designation: z.string().trim().max(80, "Designation is too long.").optional().or(z.literal("")),
  department: z.string().trim().max(80, "Department is too long.").optional().or(z.literal(""))
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: passwordSchema
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "Choose a password that is different from your current password.",
    path: ["newPassword"]
  });

export const complaintRegistrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "Name is too long."),
  email: emailSchema,
  phone: z.string().trim().max(30, "Phone number is too long.").optional(),
  designation: z.string().trim().max(80, "Designation is too long.").optional(),
  department: z
    .string()
    .trim()
    .min(2, "Enter your department.")
    .max(80, "Department is too long."),
  complaintType: z.string().trim().min(1, "Select a complaint type."),
  complaint: z
    .string()
    .trim()
    .min(10, "Describe the complaint in at least 10 characters.")
    .max(2000, "Complaint description is too long.")
});

export function firstValidationError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Please check the form and try again.";
}
