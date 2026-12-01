"use client";
import { images } from "@/app/Images";
import PublicPageShell from "@/components/Public/PublicPageShell";
import { ComplaintType } from "@/enums/ComplaintType/ComplaintType";
import {
  useRegisterComplaintMutation,
  useSendComplaintEmailMutation
} from "@/features/complaintApi";
import {
  complaintRegistrationSchema,
  firstValidationError
} from "@/lib/validation";
import {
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

const complaintTypeLabels: Record<ComplaintType, string> = {
  [ComplaintType.Network]: "Network",
  [ComplaintType.Software]: "Software",
  [ComplaintType.Hardware]: "Hardware",
  [ComplaintType.Email]: "Email",
  [ComplaintType.Printer]: "Printer",
  [ComplaintType.InternetProblem]: "Internet problem",
  [ComplaintType.Others]: "Other"
};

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

const ComplaintRegistration = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");
  const [complaintType, setComplaintType] = useState<ComplaintType | "">("");
  const [complaint, setComplaint] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [registerComplaint, { isLoading: isRegistering }] =
    useRegisterComplaintMutation();
  const [sendComplaintEmail, { isLoading: isSendingEmail }] =
    useSendComplaintEmailMutation();

  const isBusy = isRegistering || isSendingEmail;

  const clearErrors = () => {
    if (Object.keys(errors).length > 0) setErrors({});
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setDesignation("");
    setDepartment("");
    setComplaintType("");
    setComplaint("");
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!complaintType) {
      setErrors({ complaintType: "Select a complaint type." });
      toast.error("Select a complaint type.");
      return;
    }

    const parsed = complaintRegistrationSchema.safeParse({
      name,
      email,
      phone,
      designation,
      department,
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

    const formData = new FormData();
    Object.entries(parsed.data).forEach(([key, value]) => {
      formData.append(key, String(value ?? ""));
    });

    try {
      const response = await registerComplaint(formData).unwrap();

      if (!response.success) {
        toast.error(response.message || "Could not register the complaint.");
        return;
      }

      const id = response.complaint?._id;
      toast.success(response.message || "Complaint registered successfully.");
      setTrackingId(id);
      resetForm();

      if (id) {
        try {
          const emailResponse = await sendComplaintEmail({
            userEmail: parsed.data.email,
            emailType: "Tracking",
            trackingId: id
          }).unwrap();

          if (emailResponse.success) {
            toast.success(emailResponse.message || "Tracking email sent.");
          } else {
            toast.error(emailResponse.message || "Tracking email was not sent.");
          }
        } catch {
          toast.error("The complaint was saved, but the tracking email failed.");
        }
      }
    } catch {
      toast.error("Could not register the complaint. Please try again.");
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
                  Share the details below. Fields marked with an asterisk are
                  required.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-8">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-800 text-xs font-bold text-white">
                        1
                      </span>
                      <h2 className="text-base font-semibold text-gray-900">
                        Your details
                      </h2>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-gray-700">
                          Full name <span className="text-red-500">*</span>
                        </span>
                        <input
                          id="name"
                          type="text"
                          value={name}
                          onChange={(event) => {
                            setName(event.target.value);
                            clearErrors();
                          }}
                          autoComplete="name"
                          placeholder="e.g. Irfan Shah"
                          aria-invalid={Boolean(errors.name)}
                          className={`${inputClass} ${errors.name ? invalidClass : ""}`}
                        />
                        {fieldError("name")}
                      </label>

                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-gray-700">
                          Phone number
                        </span>
                        <input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(event) => {
                            setPhone(event.target.value);
                            clearErrors();
                          }}
                          autoComplete="tel"
                          placeholder="e.g. 03001234567"
                          className={`${inputClass} ${errors.phone ? invalidClass : ""}`}
                        />
                        {fieldError("phone")}
                      </label>
                    </div>

                    <label className="mt-4 block">
                      <span className="mb-1.5 block text-sm font-medium text-gray-700">
                        Email address <span className="text-red-500">*</span>
                      </span>
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          clearErrors();
                        }}
                        autoComplete="email"
                        placeholder="e.g. name@example.com"
                        aria-invalid={Boolean(errors.email)}
                        className={`${inputClass} ${errors.email ? invalidClass : ""}`}
                      />
                      {fieldError("email")}
                    </label>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-gray-700">
                          Designation
                        </span>
                        <input
                          id="designation"
                          type="text"
                          value={designation}
                          onChange={(event) => {
                            setDesignation(event.target.value);
                            clearErrors();
                          }}
                          placeholder="e.g. IT Officer"
                          className={`${inputClass} ${
                            errors.designation ? invalidClass : ""
                          }`}
                        />
                        {fieldError("designation")}
                      </label>

                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-gray-700">
                          Department <span className="text-red-500">*</span>
                        </span>
                        <input
                          id="department"
                          type="text"
                          value={department}
                          onChange={(event) => {
                            setDepartment(event.target.value);
                            clearErrors();
                          }}
                          placeholder="e.g. Accounts"
                          aria-invalid={Boolean(errors.department)}
                          className={`${inputClass} ${
                            errors.department ? invalidClass : ""
                          }`}
                        />
                        {fieldError("department")}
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
                        onValueChange={(value: ComplaintType) => {
                          setComplaintType(value);
                          clearErrors();
                        }}
                      >
                        <SelectTrigger
                          className={`${inputClass} w-full ${
                            errors.complaintType ? invalidClass : ""
                          }`}
                        >
                          <SelectValue placeholder="Select a complaint type" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(ComplaintType).map((option) => (
                            <SelectItem key={option} value={option}>
                              {complaintTypeLabels[option]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                    disabled={isBusy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-green-800/60"
                  >
                    {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isRegistering ? "Registering complaint" : "Register complaint"}
                    {!isBusy && <ArrowRight size={16} />}
                  </button>
                </form>
              </>
            )}
          </section>

          <aside className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-green-800 via-green-900 to-black p-8 text-white lg:block lg:sticky lg:top-24">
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

              <div className="mt-8 overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-3">
                <Image
                  src={images.ComplaintPicture}
                  alt="Complaint registration illustration"
                  width={420}
                  height={280}
                  className="h-auto w-full rounded-xl object-cover"
                />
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
