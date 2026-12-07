"use client";
import { signInAction } from "@/actions/auth";
import { images } from "@/app/Images";
import { homeRouteForRole, isSafeInternalPath } from "@/lib/roleRoutes";
import { firstValidationError, signInSchema } from "@/lib/validation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Search,
  ShieldCheck
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";
import { toast } from "react-toastify";
import Spinner from "../Spinner/Spinner";

const highlights = [
  {
    icon: ShieldCheck,
    title: "Secure by design",
    description: "Role-based access keeps every complaint and account protected."
  },
  {
    icon: Search,
    title: "Clear visibility",
    description: "Follow complaints from registration through to resolution."
  },
  {
    icon: LockKeyhole,
    title: "Account safety",
    description: "Temporary passwords expire as soon as a new one is chosen."
  }
];

type AuthProps = {
  redirectUrl?: string | null;
};

function safeRedirectTarget(redirectUrl?: string | null) {
  if (!isSafeInternalPath(redirectUrl)) return null;
  if (redirectUrl === "/auth" || redirectUrl === "/change-password") return null;

  return redirectUrl;
}

const Auth = ({ redirectUrl }: AuthProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const parsed = signInSchema.safeParse({ email, password });

    if (!parsed.success) {
      toast.error(firstValidationError(parsed.error));
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await signInAction(parsed.data);

      if (!response.success) {
        toast.error(response.message);
        setIsSubmitting(false);
        return;
      }

      const loggedInUser = response.loggedInUser;
      const requestedPath = safeRedirectTarget(redirectUrl);

      if (loggedInUser?.mustChangePassword) {
        const changePasswordUrl = requestedPath
          ? `/change-password?redirect_url=${encodeURIComponent(requestedPath)}`
          : "/change-password";

        toast.info("Set a new password before continuing.");
        router.replace(changePasswordUrl);
        return;
      }

      toast.success(response.message);
      router.replace(
        requestedPath ?? homeRouteForRole(loggedInUser?.role)
      );
      // Keep the spinner up until the destination route has rendered.
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";

  return (
    <div className="flex min-h-screen bg-white">
      {isSubmitting && <Spinner />}

      <div className="flex w-full flex-col lg:w-[52%]">
        <header className="flex items-center justify-between px-6 py-5 md:px-10">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src={images.Logo}
              width={48}
              height={48}
              alt="IHRA logo"
              className="h-11 w-11 object-contain"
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

          <Link
            href="/"
            className="text-sm font-medium text-gray-500 transition hover:text-green-800"
          >
            Back to home
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 pb-10 md:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-green-800">
                <ShieldCheck size={14} />
                Staff access
              </span>
              <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                Welcome back
              </h1>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Sign in with the work email and password your administrator
                provided.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Email address
                </span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    placeholder="name@ihra.gov.pk"
                    required
                    className={inputClass}
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Password
                </span>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-green-800/60"
              >
                Sign in
                <ArrowRight size={16} />
              </button>
            </form>

            <p className="mt-4 text-center text-xs leading-5 text-gray-400">
              Accounts are created by an administrator. If you have forgotten your
              password, ask an administrator to reset it from the employee
              directory.
            </p>
          </div>
        </main>
      </div>

      <aside className="relative hidden w-[48%] flex-col justify-between overflow-hidden bg-gradient-to-br from-green-800 via-green-900 to-black p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]">
            <ShieldCheck size={14} />
            IHRA service standards
          </span>

          <h2 className="mt-8 max-w-md text-3xl font-semibold leading-tight">
            Managing healthcare complaints with clarity and care.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-green-100/80">
            A single, accountable workspace for receiving complaints, assigning
            responsibility and keeping citizens informed at every step.
          </p>

          <div className="mt-10 space-y-5">
            {highlights.map((item) => (
              <div key={item.title} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <item.icon size={18} className="text-green-200" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-1 max-w-xs text-xs leading-5 text-green-100/70">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
          <p className="text-sm leading-6 text-green-50/90">
            Every complaint is an opportunity to improve the quality and safety of
            healthcare in Islamabad.
          </p>
          <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-green-200/70">
            Islamabad Healthcare Regulatory Authority
          </p>
        </div>
      </aside>
    </div>
  );
};

export default Auth;
