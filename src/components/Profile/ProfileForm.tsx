"use client";

import { updateMyProfileAction } from "@/actions/auth";
import type { SessionUser } from "@/lib/types";
import { Mail, Shield, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "react-toastify";

type Props = {
  user: SessionUser;
};

const ProfileForm = ({ user }: Props) => {
  const router = useRouter();
  const [name, setName] = useState(user.name ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [designation, setDesignation] = useState(user.designation ?? "");
  const [department, setDepartment] = useState(user.department ?? "");
  const [saving, setSaving] = useState(false);

  const initials = (user.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const result = await updateMyProfileAction({
        name,
        phone,
        designation,
        department
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    } catch {
      toast.error("Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-green-900 via-green-800 to-emerald-700 px-6 py-6 text-white">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold ring-1 ring-white/20">
              {initials || "U"}
            </div>
            <div>
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p className="mt-1 text-sm text-green-50/85">{user.email}</p>
              <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium capitalize ring-1 ring-white/15">
                <Shield size={13} />
                {user.role}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 border-t border-gray-100 bg-gray-50/60 px-6 py-4 sm:grid-cols-3">
          <InfoItem icon={<Mail size={15} />} label="Email" value={user.email} />
          <InfoItem icon={<UserIcon size={15} />} label="Department" value={user.department || "Not set"} />
          <InfoItem icon={<Shield size={15} />} label="Account status" value={user.isActive ? "Active" : "Inactive"} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-gray-900">Personal information</h3>
            <p className="text-sm text-gray-500">Update your profile details used across the complaint system.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                  placeholder="Your full name"
                  required
                />
              </Field>

              <Field label="Phone number">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                  placeholder="Phone number"
                />
              </Field>

              <Field label="Designation">
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                  placeholder="Your designation"
                />
              </Field>

              <Field label="Department">
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                  placeholder="Your department"
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email address">
                <input
                  type="email"
                  value={user.email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600"
                />
                <p className="mt-1 text-xs text-gray-500">Email is managed by the administrator.</p>
              </Field>

              <Field label="Role">
                <input
                  type="text"
                  value={user.role}
                  readOnly
                  className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm capitalize text-gray-600"
                />
                <p className="mt-1 text-xs text-gray-500">Role is assigned by the administrator.</p>
              </Field>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">Account security</h3>
          <p className="mt-1 text-sm text-gray-500">
            Keep your account secure by using a strong password.
          </p>

          <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-medium text-gray-800">Password</p>
            <p className="mt-1 text-xs text-gray-500">
              Use the change password page to update your password.
            </p>
            <Link
              href="/change-password"
              className="mt-4 inline-flex rounded-lg border border-green-800 px-4 py-2 text-sm font-medium text-green-800 transition hover:bg-green-800 hover:text-white"
            >
              Change password
            </Link>
          </div>

          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-900">Profile tip</p>
            <p className="mt-1 text-xs leading-5 text-amber-800">
              Make sure your department and designation are correct. They are used when you register complaints.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

function Field({
  label,
  required,
  children
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function InfoItem({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-green-800">{icon}</div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
        <p className="mt-0.5 text-sm font-medium text-gray-800">{value}</p>
      </div>
    </div>
  );
}

export default ProfileForm;
