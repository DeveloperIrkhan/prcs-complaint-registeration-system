import PublicPageShell from "@/components/Public/PublicPageShell";
import { images } from "../Images";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  LockKeyhole,
  MailCheck,
  Search,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const highlights = [
  { icon: CheckCircle2, label: "Confidential handling" },
  { icon: Clock3, label: "24/7 online access" },
  { icon: MailCheck, label: "Email updates" },
];

const services = [
  {
    icon: FileText,
    title: "File a complaint",
    description:
      "Share the details of your concern about a healthcare service, facility or professional in Islamabad.",
    href: "/register-complaint",
    action: "Start a complaint",
  },
  {
    icon: Search,
    title: "Track progress",
    description:
      "Use your complaint tracking ID to see the current status and follow the case from start to finish.",
    href: "/complaint-tracking",
    action: "Track a complaint",
  },
  {
    icon: LockKeyhole,
    title: "Secure communication",
    description:
      "Your information is handled carefully and every update is recorded by the complaint team.",
    href: "/register-complaint",
    action: "Learn more",
  },
];

const steps = [
  {
    title: "Submit your details",
    description:
      "Complete the online form with a clear description of the issue and your contact information.",
  },
  {
    title: "We review and assign",
    description:
      "The IHRA team reviews the complaint and assigns it to the right officer for action.",
  },
  {
    title: "Follow the outcome",
    description:
      "Use your tracking ID to check progress and receive updates as the complaint is resolved.",
  },
];

const HomePage = () => {
  return (
    <PublicPageShell active="home">
      <div>
        <section className="relative overflow-hidden bg-gradient-to-b from-green-50 via-white to-white">
          <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-green-800/10 blur-3xl" />
          <div className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-black/5 blur-3xl" />

          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 md:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-green-800">
                <ShieldCheck size={14} />
                Official IHRA IT Support Management System
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-gray-900 sm:text-5xl">
                Your IT Team is Just{" "}
                <span className="text-green-800">One Click Away</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-gray-600">
                Report technical issues, equipment faults, or access requests in
                seconds. Monitor resolution progress and get timely updates
                directly from your IT Helpdesk.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register-complaint"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
                >
                  File a complaint
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href="/complaint-tracking"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-800 transition hover:border-green-700 hover:text-green-800"
                >
                  Track a complaint
                  <Search size={16} />
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-gray-600">
                {highlights.map((item) => (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-2"
                  >
                    <item.icon size={16} className="text-green-700" />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute -inset-4 rounded-4xl bg-linear-to-br from-green-800/10 to-black/5 blur-xl" />

              <div className="relative overflow-hidden rounded-3xl border border-green-100 bg-white p-3 shadow-2xl">
                <Image
                  src={images.MainPicture}
                  alt="IHRA IT Support Management System illustration"
                  width={620}
                  height={460}
                  priority
                  className="h-auto w-full rounded-2xl object-cover"
                />
              </div>

              <div className="absolute -bottom-5 left-2 hidden rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-lg sm:block">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-800">
                    <FileText size={17} />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-gray-500">
                      Complaint status
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      Tracked end to end
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 right-2 hidden rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-lg sm:block">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-green-700" />
                  <p className="text-xs font-semibold text-gray-800">
                    Secure and confidential
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-gray-200 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4 md:px-6">
            {[
              { value: "24/7", label: "Online complaint intake" },
              { value: "3 steps", label: "Simple submission" },
              { value: "Secure", label: "Confidential records" },
              { value: "Live", label: "Status updates" },
            ].map((item) => (
              <div key={item.label} className="text-center md:text-left">
                <p className="text-2xl font-bold text-green-800">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-gray-500 md:text-sm">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="services" className="scroll-mt-24 bg-white py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-800">
                SUPPORT & SERVICES
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
                Fast, transparent IT help at your fingertips{" "}
              </h2>
              <p className="mt-3 text-sm leading-6 text-gray-600">
                Whether you need hardware repairs, software installation,
                network troubleshooting, or account access, our IT portal brings
                every service together. Submit your ticket once, follow
                support staff updates in real time, and keep a complete record from
                initial report to final resolution.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {services.map((service) => (
                <div
                  key={service.title}
                  className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-green-700 hover:shadow-lg"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-800 transition group-hover:bg-green-800 group-hover:text-white">
                    <service.icon size={22} />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-gray-900">
                    {service.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-gray-600">
                    {service.description}
                  </p>
                  <Link
                    href={service.href}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-green-800 hover:underline"
                  >
                    {service.action}
                    <ArrowRight size={15} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-24 border-y border-gray-200 bg-gray-50 py-16 md:py-20"
        >
          <div className="mx-auto grid max-w-6xl gap-10 px-4 md:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-800">
                How it works
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
                A clear process from start to resolution
              </h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-gray-600">
                Every complaint follows a structured workflow so nothing is
                missed and every update is accountable.
              </p>
              <Link
                href="/register-complaint"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
              >
                Register your complaint
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="flex gap-4 rounded-2xl border border-gray-200 bg-white p-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-800 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-gray-900">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-gray-600">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-800 via-green-900 to-black px-6 py-12 text-white md:px-12">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-emerald-400/10 blur-3xl" />

              <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                <div>
                  <h2 className="max-w-xl text-2xl font-bold md:text-3xl">
                    Facing an issue with your system or network?{" "}
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-green-100/80">
                    Submit a ticket online. Our IT team will review your request
                    and keep you updated.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/register-complaint"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-50"
                  >
                    Submit a ticket
                    <ArrowRight size={16} />
                  </Link>
                  <Link
                    href="/auth"
                    className="inline-flex items-center justify-center rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Staff sign in
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
};

export default HomePage;
