"use client";
import { images } from "@/app/Images";
import { complaintsApi } from "@/features/complaintApi";
import { useComplaintStore } from "@/features/store";
import {
  useLoginUserMutation,
  useRegisterUserMutation,
  userApi
} from "@/features/UserAPI";
import { useUserStore } from "@/features/UserStore";
import { setWithExpiry } from "@/helpers/storageHelper";
import { firstValidationError, signInSchema, signUpSchema } from "@/lib/validation";
import {
  ArrowRight,
  CheckCircle2,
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
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import Spinner from "../Spinner/Spinner";

type AuthMode = "login" | "signup";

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

const Auth = () => {
  const [mode, setMode] = useState<AuthMode>("login");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [loginUser] = useLoginUserMutation();
  const [signupUser] = useRegisterUserMutation();
  const dispatch = useDispatch();
  const router = useRouter();

  const passwordsDoNotMatch =
    mode === "signup" && confirmPassword.length > 0 && password !== confirmPassword;

  const passwordChecks = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "Uppercase letter", valid: /[A-Z]/.test(password) },
    { label: "Lowercase letter", valid: /[a-z]/.test(password) },
    { label: "Number", valid: /[0-9]/.test(password) },
    { label: "Special character", valid: /[^A-Za-z0-9]/.test(password) }
  ];

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const resetSessionState = () => {
    useComplaintStore.getState().setComplaints([]);
    useUserStore.getState().setUsers([]);
    dispatch(complaintsApi.util.resetApiState());
    dispatch(userApi.util.resetApiState());
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (passwordsDoNotMatch) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === "login") {
        const parsed = signInSchema.safeParse({ email, password });

        if (!parsed.success) {
          toast.error(firstValidationError(parsed.error));
          return;
        }

        const response = await loginUser(parsed.data).unwrap();

        if (!response?.success) {
          toast.error(response?.message ?? "Unable to sign in.");
          return;
        }

        resetSessionState();
        setWithExpiry({
          key: "userLogin",
          value: response.loggedInUser,
          timeInHours: 7
        });

        if (response.loggedInUser?.mustChangePassword) {
          toast.info("Set a new password before opening your dashboard.");
          router.replace("/change-password");
          return;
        }

        toast.success(response.message);
        router.replace(
          response.loggedInUser?.role === "admin" ? "/dashboard" : "/user-dashboard"
        );
        return;
      }

      const parsed = signUpSchema.safeParse({
        name: `${firstName} ${lastName}`.trim(),
        email,
        phoneNo,
        password
      });

      if (!parsed.success) {
        toast.error(firstValidationError(parsed.error));
        return;
      }

      const response = await signupUser({
        name: parsed.data.name,
        email: parsed.data.email,
        phoneNo: parsed.data.phoneNo ?? "",
        password: parsed.data.password
      }).unwrap();

      if (!response?.success) {
        toast.error(response?.message ?? "Unable to create the account.");
        return;
      }

      toast.success(response.message);
      switchMode("login");
    } catch (error) {
      const message =
        (error as { data?: { message?: string } })?.data?.message ??
        "Something went wrong. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";
  const plainInputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";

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
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h1>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                {mode === "login"
                  ? "Sign in with your work email to manage complaints and assignments."
                  : "Register your details. An administrator will review and activate your account."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">
                      First name
                    </span>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      autoComplete="given-name"
                      placeholder="Ayesha"
                      required
                      className={plainInputClass}
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">
                      Last name
                    </span>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                      autoComplete="family-name"
                      placeholder="Khan"
                      required
                      className={plainInputClass}
                    />
                  </label>
                </div>
              )}

              {mode === "signup" && (
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">
                    Phone number
                  </span>
                  <input
                    type="tel"
                    value={phoneNo}
                    onChange={(event) => setPhoneNo(event.target.value)}
                    autoComplete="tel"
                    placeholder="03xx xxxxxxx"
                    required
                    className={plainInputClass}
                  />
                </label>
              )}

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
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    placeholder="Enter your password"
                    required
                    minLength={mode === "signup" ? 8 : 1}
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

              {mode === "signup" && (
                <>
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
                      Confirm password
                    </span>
                    <div className="relative">
                      <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        autoComplete="new-password"
                        placeholder="Re-enter your password"
                        required
                        minLength={8}
                        className={`${inputClass} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((value) => !value)}
                        aria-label={
                          showConfirmPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {passwordsDoNotMatch && (
                      <p className="mt-1.5 text-xs font-medium text-red-600">
                        Passwords do not match.
                      </p>
                    )}
                  </label>
                </>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-green-800/60"
              >
                {mode === "login" ? "Sign in" : "Create account"}
                <ArrowRight size={16} />
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              {mode === "login" ? (
                <p>
                  Need an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("signup")}
                    className="font-semibold text-green-800 hover:underline"
                  >
                    Sign up
                  </button>
                </p>
              ) : (
                <p>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="font-semibold text-green-800 hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              )}
            </div>

            {mode === "login" && (
              <p className="mt-4 text-center text-xs leading-5 text-gray-400">
                Forgot your password? Ask an administrator to reset it from the team
                directory.
              </p>
            )}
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
