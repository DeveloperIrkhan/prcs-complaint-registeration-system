"use client";
import { registerComplaintAction } from "@/actions/complaints";
import { images } from "@/app/Images";
import PublicPageShell from "@/components/Public/PublicPageShell";
import type { ComplaintTypeConfig } from "@/lib/appSettings";
import type { SessionUser } from "@/lib/types";
import {
  complaintRegistrationSchema,
  firstValidationError
} from "@/lib/validation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  MailCheck,
  ShieldCheck
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { toast } from "react-toastify";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../ui/select";

const highlights = [
  {
    icon: FileText,
    title: "Clear submission",
    description: "Give us the details once. Every complaint gets a reference ID."
  },
  {
    icon: Clock3,
    title: "Structured review",
    description: "The IHRA team reviews, assigns and tracks each case carefully."
  },
  {
    icon: ShieldCheck,
    title: "Confidential handling",
    description: "Your information is used only to manage and resolve the complaint."
  }
];

type ComplaintRegistrationProps = {
  user: SessionUser;
  complaintTypes: ComplaintTypeConfig[];
};

const ComplaintRegistration = ({ user, complaintTypes }: ComplaintRegistrationProps) => {
  const [complaintType, setComplaintType] = useState("");
  const [complaint, setComplaint] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isBusy, setIsBusy] = useState(false);

  const profileIncomplete =
    !user.department?.trim() || !user.designation?.trim();

  const clearErrors = () => {
    if (Object.keys(errors).length > 0) setErrors({});
  };

  const resetForm = () => {
    setComplaintType("");
    setComplaint("");
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (profileIncomplete) {
      toast.error(
        "Your profile is missing a department or designation. Contact an administrator."
      );
      return;
    }

    if (!complaintType) {
      setErrors({ complaintType: "Select a complaint type." });
      toast.error("Select a complaint type.");
      return;
    }

    const parsed = complaintRegistrationSchema.safeParse({
      name: user.name,
      email: user.email,
      phone: user.phone,
      designation: user.designation,
      department: user.department,
      complaintType,
      complaint
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};

      parsed.error.issues.forEach((issue) => {
        const field = String(issue.path[0] ?? "");
        if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
      });

      setErrors(fieldErrors);
      toast.error(firstValidationError(parsed.error));
      return;
    }

    clearErrors();
    setIsBusy(true);

    try {
      const response = await registerComplaintAction({
        complaintType: parsed.data.complaintType,
        complaint: parsed.data.complaint
      });

      if (!response.success) {
        toast.error(response.message || "Could not register the complaint.");
        return;
      }

      toast.success(response.message || "Complaint registered successfully.");
      setTrackingId(response.trackingId);
      resetForm();

      if (response.emailSent) {
        toast.success(response.emailMessage || "Tracking email sent.");
      } else {
        toast.error(response.emailMessage || "Tracking email was not sent.");
      }
    } catch {
      toast.error("Could not register the complaint. Please try again.");
    } finally {
      setIsBusy(false);
    }
  };

  const copyTrackingId = async () => {
    try {
      await navigator.clipboard.writeText(trackingId);
      toast.success("Tracking ID copied.");
    } catch {
      toast.error("Could not copy the ID. Please select and copy it manually.");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";
  const readOnlyClass =
    "w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-700 outline-none";
  const invalidClass = "border-red-400 focus:border-red-500 focus:ring-red-100";

  const fieldError = (field: string) =>
    errors[field] ? (
      <p className="mt-1.5 text-xs font-medium text-red-600">{errors[field]}</p>
    ) : null;

  return (
    <PublicPageShell active="register">
      <div className="bg-gray-50">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:py-16">
          <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
            {trackingId ? (
              <div className="py-6 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-800">
                  <CheckCircle2 size={32} />
                </span>
                <h1 className="mt-6 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                  Complaint registered
                </h1>
                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600">
                  Your complaint has been recorded. Keep this tracking ID safe and
                  use it to check progress at any time.
                </p>

                <div className="mx-auto mt-6 max-w-md rounded-2xl border border-green-200 bg-green-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-800">
                    Tracking ID
                  </p>
                  <p className="mt-2 break-all rounded-xl bg-white px-4 py-3 font-mono text-sm font-semibold text-gray-900 shadow-sm">
                    {trackingId}
                  </p>
                  <button
                    type="button"
                    onClick={copyTrackingId}
                    className="mt-3 text-sm font-semibold text-green-800 hover:underline"
                  >
                    Copy tracking ID
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                  <MailCheck size={15} className="text-green-700" />
                  A tracking link has also been emailed to you.
                </div>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    href={`/complaint-tracking/${trackingId}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
                  >
                    Track complaint
                    <ArrowRight size={16} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackingId("");
                      resetForm();
                    }}
                    className="inline-flex items-center justify-center rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-green-700 hover:text-green-800"
                  >
                    Register another
                  </button>
                </div>
              </div>
            ) : (
              <>
                <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-green-800">
                  <ShieldCheck size={14} />
                  Official complaint form
                </span>
                <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                  Register your complaint
                </h1>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Your details are taken from your employee profile. Share the
                  complaint details below.
                </p>

                {profileIncomplete && (
                  <div className="mt-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <AlertTriangle
                      size={18}
                      className="mt-0.5 shrink-0 text-amber-600"
                    />
                    <p className="text-xs leading-5 text-amber-900">
                      Your profile is missing a department or designation. Ask an
                      administrator to complete your profile before filing a
                      complaint.
                    </p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-8">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-800 text-xs font-bold text-white">
                        1
                      </span>
                      <h2 className="text-base font-semibold text-gray-900">
                        Your details
                      </h2>
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                        From profile
                      </span>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-gray-700">
                          Full name
                        </span>
                        <input
                          id="name"
                          type="text"
                          value={user.name}
                          readOnly
                          aria-readonly="true"
                          className={readOnlyClass}
                        />
                      </label>

                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-gray-700">
                          Phone number
                        </span>
                        <input
                          id="phone"
                          type="tel"
                          value={user.phone ?? ""}
                          placeholder="Not provided"
                          readOnly
                          aria-readonly="true"
                          className={readOnlyClass}
                        />
                      </label>
                    </div>

                    <label className="mt-4 block">
                      <span className="mb-1.5 block text-sm font-medium text-gray-700">
                        Email address
                      </span>
                      <input
                        id="email"
                        type="email"
                        value={user.email}
                        readOnly
                        aria-readonly="true"
                        className={readOnlyClass}
                      />
                    </label>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-gray-700">
                          Designation
                        </span>
                        <input
                          id="designation"
                          type="text"
                          value={user.designation ?? ""}
                          placeholder="Not provided"
                          readOnly
                          aria-readonly="true"
                          className={readOnlyClass}
                        />
                      </label>

                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-gray-700">
                          Department
                        </span>
                        <input
                          id="department"
                          type="text"
                          value={user.department ?? ""}
                          placeholder="Not provided"
                          readOnly
                          aria-readonly="true"
                          className={readOnlyClass}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-8">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-800 text-xs font-bold text-white">
                        2
                      </span>
                      <h2 className="text-base font-semibold text-gray-900">
                        Complaint details
                      </h2>
                    </div>

                    <label className="mt-5 block">
                      <span className="mb-1.5 block text-sm font-medium text-gray-700">
                        Complaint type <span className="text-red-500">*</span>
                      </span>
                      <Select
                        value={complaintType}
                        onValueChange={(value) => {
                          setComplaintType(value);
                          clearErrors();
                        }}
                      >
                        <SelectTrigger
                          className={`${inputClass} w-full ${
                            errors.complaintType ? invalidClass : ""
                          }`}
                        >
                          <SelectValue placeholder={complaintTypes.length > 0 ? "Select a complaint type" : "No complaint types available"} />
                        </SelectTrigger>
                        <SelectContent>
                          {complaintTypes.map((option) => (
                            <SelectItem key={option.id} value={option.id}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {complaintTypes.length === 0 && (
                        <p className="mt-1.5 text-xs font-medium text-amber-700">
                          Complaint types are not configured yet. Please contact an administrator.
                        </p>
                      )}
                      {fieldError("complaintType")}
                    </label>

                    <label className="mt-4 block">
                      <span className="mb-1.5 block text-sm font-medium text-gray-700">
                        Describe your complaint <span className="text-red-500">*</span>
                      </span>
                      <textarea
                        id="complaint"
                        value={complaint}
                        onChange={(event) => {
                          setComplaint(event.target.value);
                          clearErrors();
                        }}
                        rows={5}
                        placeholder="Include what happened, when it happened and any relevant reference numbers."
                        aria-invalid={Boolean(errors.complaint)}
                        className={`${inputClass} resize-none leading-6 ${
                          errors.complaint ? invalidClass : ""
                        }`}
                      />
                      {fieldError("complaint")}
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy || profileIncomplete}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-green-800/60"
                  >
                    {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isBusy ? "Registering complaint" : "Register complaint"}
                    {!isBusy && <ArrowRight size={16} />}
                  </button>
                </form>
              </>
            )}
          </section>

          <aside className="relative hidden overflow-hidden rounded-3xl bg-linear-to-tr from-green-800 via-green-900 to-black p-8 text-white lg:block lg:sticky lg:top-24">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]">
                <ShieldCheck size={14} />
                IHRA service standards
              </span>

              <h2 className="mt-7 text-2xl font-semibold leading-tight">
                Every concern is recorded, reviewed and followed through.
              </h2>
              <p className="mt-3 text-sm leading-6 text-green-100/80">
                Registering a complaint creates a clear record for the IHRA team and
                a tracking ID you can use to follow progress.
              </p>

              <div className="mt-8 space-y-5">
                {highlights.map((item) => (
                  <div key={item.title} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                      <item.icon size={18} className="text-green-200" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-green-100/70">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-2xl bg-black p-5">
                <p className="text-sm leading-6 text-gray-200">
                  After submission, check your email for the tracking link and use
                  it to follow your complaint.
                </p>
                <Link
                  href="/complaint-tracking"
                  className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-white hover:underline"
                >
                  Already have an ID? Track it here
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PublicPageShell>
  );
};

export default ComplaintRegistration;
