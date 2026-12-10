"use client";

import { images } from "@/app/Images";
import { cn } from "@/lib/utils";
import { ClipboardList, FileText, LayoutDashboard, Menu, Settings, UserRound, Users, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import CollapsibleButton from "./CollapsibleButton";

const Brand = () => (
  <Link href="/dashboard" className="flex items-center gap-2 px-4 py-3">
    <Image
      src={images.Logo}
      width={48}
      height={48}
      alt="IHRA logo"
      className="h-12 w-12 object-contain"
    />
    <div>
      <p className="text-lg font-bold tracking-wide text-green-800">IHRA</p>
      <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
        IT Support Management System
      </p>
    </div>
  </Link>
);

const SideBarComponent = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const isTechnician = pathname.startsWith("/user-dashboard");

  const linkClass =
    "flex h-14 items-center gap-3 px-4 text-sm text-gray-700 transition hover:bg-green-100";

  const linkClassFor = (href: string) =>
    cn(
      linkClass,
      pathname === href && "bg-green-50 font-semibold text-green-800"
    );

  const navigation = isTechnician ? (
    <nav className="p-2">
      <Link href="/user-dashboard" className={linkClassFor("/user-dashboard")}>
        <FileText size={20} className="text-green-800" /> My assigned complaints
      </Link>
      <Link href="/user-dashboard/profile" className={linkClassFor("/user-dashboard/profile")}>
        <UserRound size={20} className="text-green-800" /> My profile
      </Link>
    </nav>
  ) : (
    <nav>
      <Link href="/dashboard" className={linkClassFor("/dashboard")}>
        <LayoutDashboard size={20} className="text-green-800" /> Dashboard
      </Link>

      <CollapsibleButton title="Complaints">
        <Link
          href="/dashboard/manage-complaints"
          className={linkClassFor("/dashboard/manage-complaints")}
        >
          <FileText size={20} className="text-green-800" /> All complaints
        </Link>
        <Link
          href="/dashboard/audit-logs"
          className={linkClassFor("/dashboard/audit-logs")}
        >
          <ClipboardList size={20} className="text-green-800" /> Reports
        </Link>
      </CollapsibleButton>

      <CollapsibleButton title="Employees">
        <Link
          href="/dashboard/users/list-all-users"
          className={linkClassFor("/dashboard/users/list-all-users")}
        >
          <Users size={20} className="text-green-800" /> All employees
        </Link>
      </CollapsibleButton>

      <Link href="/dashboard/settings" className={linkClassFor("/dashboard/settings")}>
        <Settings size={20} className="text-green-800" /> Settings
      </Link>
      <Link href="/dashboard/profile" className={linkClassFor("/dashboard/profile")}>
        <UserRound size={20} className="text-green-800" /> My profile
      </Link>
    </nav>
  );

  return (
    <>
      <div className="md:hidden">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open menu"
          className="fixed left-4 top-4 z-40 rounded-full border border-gray-200 bg-white p-2 shadow-md"
        >
          <Menu className="h-5 w-5 text-gray-700" />
        </button>

        {isOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/40"
            onClick={() => setIsOpen(false)}
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transition-transform duration-300 ${
            isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b pr-3">
            <Brand />
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close menu"
              className="rounded-full p-1 text-gray-600 hover:bg-gray-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div onClick={() => setIsOpen(false)}>{navigation}</div>
        </aside>
      </div>

      <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white md:block">
        <div className="border-b">
          <Brand />
        </div>
        {navigation}
      </aside>
    </>
  );
};

export default SideBarComponent;
