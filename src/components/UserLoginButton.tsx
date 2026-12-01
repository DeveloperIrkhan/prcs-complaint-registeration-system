"use client";
import { complaintsApi } from "@/features/complaintApi";
import { useComplaintStore } from "@/features/store";
import { useSignOutMutation, userApi } from "@/features/UserAPI";
import { useUserStore } from "@/features/UserStore";
import { getWithExpiry } from "@/helpers/storageHelper";
import { KeyRound, LogOut, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import Spinner from "./Spinner/Spinner";

interface SessionUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  mustChangePassword?: boolean;
}

const UserLoginButton = () => {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [signOutRequest, { isLoading }] = useSignOutMutation();
  const dispatch = useDispatch();
  const router = useRouter();

  useEffect(() => {
    setUser(getWithExpiry<SessionUser>("userLogin"));
  }, []);

  const handleSignOut = async () => {
    try {
      const response = await signOutRequest().unwrap();

      localStorage.removeItem("userLogin");
      useComplaintStore.getState().setComplaints([]);
      useUserStore.getState().setUsers([]);
      dispatch(complaintsApi.util.resetApiState());
      dispatch(userApi.util.resetApiState());

      toast.success(response.message ?? "Signed out successfully.");
      router.replace("/auth");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
    }
  };

  const initials = user?.name
    ?.split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="group relative">
      {isLoading && <Spinner />}

      <button
        type="button"
        aria-label="Account menu"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-green-800 bg-white text-sm font-bold text-green-800 transition hover:bg-green-800 hover:text-white"
      >
        {user ? initials : <User size={18} />}
      </button>

      <div className="invisible absolute right-0 z-50 mt-2 w-64 rounded-lg border border-gray-200 bg-white p-4 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        {user ? (
          <div className="space-y-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-800">
                {user.name}
              </p>
              <p className="truncate text-xs text-gray-500">{user.email}</p>
              {user.mustChangePassword && (
                <p className="mt-1 text-xs font-medium text-amber-600">
                  Password change required
                </p>
              )}
            </div>

            <div className="space-y-1 border-t border-gray-100 pt-2">
              <Link
                href="/change-password"
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800"
              >
                <KeyRound size={15} />
                Change password
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <Link
            href="/auth"
            className="block text-sm font-medium text-green-800 hover:underline"
          >
            Sign in
          </Link>
        )}
      </div>
    </div>
  );
};

export default UserLoginButton;
