"use client";

import { getSessionAction, signOutAction } from "@/actions/auth";
import { images } from "@/app/Images";
import { homeRouteForRole } from "@/lib/roleRoutes";
import type { SessionUser } from "@/lib/types";
import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

type PublicHeaderProps = {
  active?: "home" | "track" | "register";
};

const navigation = [
  { key: "home", label: "Home", href: "/" },
  { key: "register", label: "File a complaint", href: "/register-complaint" },
  { key: "track", label: "Track complaint", href: "/complaint-tracking" }
] as const;

const PublicHeader = ({ active }: PublicHeaderProps) => {
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    getSessionAction()
      .then((user) => {
        if (isMounted) setSessionUser(user);
      })
      .catch(() => {
        if (isMounted) setSessionUser(null);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const dashboardHref = homeRouteForRole(sessionUser?.role);
  const dashboardLabel =
    sessionUser?.role === "employee" ? "Complaint form" : "Dashboard";

  const handleSignOut = async () => {
    setIsSigningOut(true);

    try {
      const response = await signOutAction();

      if (!response.success) {
        toast.error(response.message);
        setIsSigningOut(false);
        return;
      }

      setSessionUser(null);
      toast.success(response.message);
      router.replace("/auth");
      // Keep the button in its pending state until the sign-in page renders.
    } catch {
      toast.error("Unable to sign out. Please try again.");
      setIsSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src={images.Logo}
            width={48}
            height={48}
            alt="IHRA logo"
            className="h-11 w-11 object-contain"
          />
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-green-800">
              IHRA
            </p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-gray-500">
              IT Support Management System
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          {navigation.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`transition hover:text-green-800 ${
                active === item.key
                  ? "font-semibold text-green-800"
                  : "text-gray-600"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {sessionUser ? (
            <>
              <Link
                href={dashboardHref}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-50"
              >
                {dashboardLabel}
              </Link>
              <Link
                href="/change-password"
                className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 hover:text-green-800 sm:block"
              >
                Change password
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-green-800/60"
              >
                <LogOut size={16} />
                {isSigningOut ? "Signing out" : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-50 sm:block"
              >
                Staff sign in
              </Link>
              <Link
                href="/register-complaint"
                className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900"
              >
                File a complaint
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default PublicHeader;
