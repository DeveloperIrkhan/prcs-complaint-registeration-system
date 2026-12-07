"use client";
import { changePasswordAction } from "@/actions/auth";
import { images } from "@/app/Images";
import { homeRouteForRole, isSafeInternalPath } from "@/lib/roleRoutes";
import { firstValidationError, changePasswordSchema } from "@/lib/validation";
import type { SessionUser } from "@/lib/types";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  ShieldCheck
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";
import { toast } from "react-toastify";
import Spinner from "../Spinner/Spinner";
import UserLoginButton from "../UserLoginButton";

type ChangePasswordProps = {
  user: SessionUser;
  redirectUrl?: string | null;
};

function safeRedirectTarget(redirectUrl?: string | null) {
  if (!isSafeInternalPath(redirectUrl)) return null;
  if (redirectUrl === "/auth" || redirectUrl === "/change-password") return null;

  return redirectUrl;
}

const ChangePassword = ({ user, redirectUrl }: ChangePasswordProps) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();

  const passwordsDoNotMatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const passwordChecks = [
    { label: "At least 8 characters", valid: newPassword.length >= 8 },
    { label: "Uppercase letter", valid: /[A-Z]/.test(newPassword) },
    { label: "Lowercase letter", valid: /[a-z]/.test(newPassword) },
    { label: "Number", valid: /[0-9]/.test(newPassword) },
    { label: "Special character", valid: /[^A-Za-z0-9]/.test(newPassword) }
  ];

  const dashboardPath = homeRouteForRole(user.role);
  const destinationPath = safeRedirectTarget(redirectUrl) ?? dashboardPath;
  const backLabel =
    user.role === "employee" ? "Back to complaint form" : "Back to dashboard";

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (passwordsDoNotMatch) {
      toast.error("Passwords do not match.");
      return;
    }

    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword
    });

    if (!parsed.success) {
      toast.error(firstValidationError(parsed.error));
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await changePasswordAction(parsed.data);

      if (!response.success) {
        toast.error(response.message);
        setIsSubmitting(false);
        return;
      }

      toast.success(response.message);
      router.replace(
        safeRedirectTarget(redirectUrl) ??
          homeRouteForRole(response.loggedInUser?.role)
      );
      // Keep the spinner up until the destination route has rendered.
    } catch {
      toast.error("Unable to update the password right now.");
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-11 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";

  return (
    <div className="flex min-h-screen bg-gray-50">
      {isSubmitting && <Spinner />}

      <div className="flex w-full flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 md:px-10">
          <Link href={dashboardPath} className="flex items-center gap-3">
            <Image
              src={images.Logo}
              width={48}
              height={48}
              alt="IHRA logo"
              className="h-10 w-10 object-contain"
            />
            <div>
              <p className="text-base font-bold uppercase tracking-wide text-green-800">
                IHRA
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
                Complaint portal
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href={destinationPath}
              className="hidden items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-800 sm:inline-flex"
            >
              <ArrowLeft size={16} />
              {backLabel}
            </Link>
            <UserLoginButton user={user} />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-800">
                <KeyRound size={22} />
              </span>
              <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900">
                {user.mustChangePassword ? "Set a new password" : "Change password"}
              </h1>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                {user.mustChangePassword
                  ? "Your account is using a temporary password. Choose a new password to continue."
                  : "Use a strong password you have not used before on this account."}
              </p>
            </div>

            {user.mustChangePassword && (
              <div className="mb-6 flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-green-800" />
                <p className="text-xs leading-5 text-green-900">
                  You signed in with a temporary password. This step is required once
                  before the rest of the portal becomes available.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Current password
                </span>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="Enter your current password"
                    required
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((value) => !value)}
                    aria-label={showCurrent ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                  >
                    {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  New password
                </span>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    required
                    minLength={8}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((value) => !value)}
                    aria-label={showNew ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                  >
                    {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>

              <div className="grid grid-cols-2 gap-2">
                {passwordChecks.map((check) => (
                  <p
                    key={check.label}
                    className={`flex items-center gap-1.5 text-xs ${
                      check.valid ? "text-green-700" : "text-gray-400"
                    }`}
                  >
                    <CheckCircle2 size={13} />
                    {check.label}
                  </p>
                ))}
              </div>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Confirm new password
                </span>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="Re-enter your new password"
                    required
                    minLength={8}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((value) => !value)}
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {passwordsDoNotMatch && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    Passwords do not match.
                  </p>
                )}
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-green-800/60"
              >
                Update password
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ChangePassword;
