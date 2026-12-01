"use client";
import { images } from "@/app/Images";
import PublicPageShell from "@/components/Public/PublicPageShell";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  MailCheck,
  Search,
  ShieldCheck
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

const steps = [
  {
    icon: Search,
    title: "Enter your tracking ID",
    description: "Use the ID from your confirmation email or registration receipt."
  },
  {
    icon: FileText,
    title: "Review the current status",
    description: "See where your complaint stands and which team is handling it."
  },
  {
    icon: CheckCircle2,
    title: "Follow the outcome",
    description: "Check back any time for updates through to resolution."
  }
];

const Page = () => {
  const [trackingId, setTrackingId] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const id = trackingId.trim();

    if (!id) {
      setError("Enter your tracking ID to continue.");
      return;
    }

    setError("");
    router.push(`/complaint-tracking/${encodeURIComponent(id)}`);
  };

  return (
    <PublicPageShell active="track">
      <section className="overflow-hidden bg-gradient-to-b from-green-50 via-white to-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 md:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-green-800">
              <ShieldCheck size={14} />
              Complaint tracking
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-gray-900 sm:text-5xl">
              Know exactly where your{" "}
              <span className="text-green-800">complaint stands.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-gray-600">
              Enter the tracking ID you received after registering your complaint.
              The portal will show its current status, assigned team and latest
              update.
            </p>

            <div className="mt-8 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-7">
              <label
                htmlFor="trackingId"
                className="text-sm font-semibold text-gray-800"
              >
                Tracking ID
              </label>

              <form onSubmit={handleSubmit} className="mt-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    id="trackingId"
                    type="text"
                    value={trackingId}
                    onChange={(event) => {
                      setTrackingId(event.target.value);
                      if (error) setError("");
                    }}
                    placeholder="Paste your tracking ID here"
                    autoComplete="off"
                    aria-invalid={Boolean(error)}
                    className={`w-full rounded-xl border bg-white py-3 pl-12 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-2 focus:ring-green-700/15 ${
                      error
                        ? "border-red-400 focus:border-red-500"
                        : "border-gray-300 focus:border-green-700"
                    }`}
                  />
                </div>

                {error && (
                  <p className="mt-2 text-sm font-medium text-red-600">{error}</p>
                )}

                <button
                  type="submit"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
                >
                  Track complaint
                  <ArrowRight size={16} />
                </button>
              </form>

              <div className="mt-5 flex gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
                <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
                <div>
                  <p className="text-sm font-semibold text-green-900">
                    Where can I find my tracking ID?
                  </p>
                  <p className="mt-1 text-xs leading-5 text-gray-600">
                    It is included in the confirmation email sent after your
                    complaint was registered.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-green-800/10 to-black/5 blur-xl" />

            <div className="relative overflow-hidden rounded-3xl border border-green-100 bg-white p-3 shadow-2xl">
              <Image
                src={images.ComplaintTracking}
                alt="Complaint tracking illustration"
                width={560}
                height={420}
                priority
                className="h-auto w-full rounded-2xl object-cover"
              />
            </div>

            <div className="absolute -bottom-5 left-2 hidden items-center gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-lg sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-800">
                <Clock3 size={17} />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-gray-500">
                  Status updates
                </p>
                <p className="text-sm font-semibold text-gray-900">
                  Available at every step
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-gray-200 bg-gray-50 py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-800">
              Simple process
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              Three steps to check your complaint
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-600">
              No sign-in is required. Your tracking ID gives you direct access to
              the latest recorded progress.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-2xl border border-gray-200 bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-800">
                    <step.icon size={20} />
                  </span>
                  <span className="text-sm font-bold text-gray-300">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-gray-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-black px-6 py-6 text-white sm:flex-row sm:items-center">
            <div>
              <p className="text-base font-semibold">Have not registered yet?</p>
              <p className="mt-1 text-sm text-gray-300">
                Submit your concern first, then use the ID we send you to track it.
              </p>
            </div>
            <Link
              href="/register-complaint"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-green-900 transition hover:bg-green-50"
            >
              File a complaint
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
};

export default Page;
