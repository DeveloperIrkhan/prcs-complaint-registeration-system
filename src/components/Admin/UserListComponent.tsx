"use client";

import {
  resetUserPasswordAction,
  updateUserActiveAction
} from "@/actions/auth";
import CustomToggleButton from "@/components/CustomToggleButton";
import Spinner from "@/components/Spinner/Spinner";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import type { TeamMember } from "@/lib/types";
import { Copy, KeyRound, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

type UserListComponentProps = {
  users: TeamMember[];
  currentUserId: string;
};

const UserListComponent = ({ users, currentUserId }: UserListComponentProps) => {
  const router = useRouter();
  const [rows, setRows] = useState(users);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [selectedUser, setSelectedUser] = useState<TeamMember | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");

  useEffect(() => {
    setRows(users);
  }, [users]);

  const handleToggle = async (userId: string, isActive: boolean) => {
    setIsUpdating(true);
    setRows((current) =>
      current.map((user) =>
        user._id === userId ? { ...user, isActive } : user
      )
    );

    try {
      const response = await updateUserActiveAction(userId, isActive);

      if (!response.success) {
        setRows(users);
        toast.error(response.message, { autoClose: 2500 });
        return;
      }

      toast.success(response.message, { autoClose: 1500 });
      router.refresh();
    } catch {
      setRows(users);
      toast.error("Could not update the account.", { autoClose: 2000 });
    } finally {
      setIsUpdating(false);
    }
  };

  const openResetDialog = (user: TeamMember) => {
    setSelectedUser(user);
    setTemporaryPassword("");
  };

  const closeResetDialog = () => {
    if (isResetting) return;
    setSelectedUser(null);
    setTemporaryPassword("");
  };

  const handleResetPassword = async () => {
    if (!selectedUser?._id) return;

    setIsResetting(true);

    try {
      const response = await resetUserPasswordAction(selectedUser._id);

      if (!response.success) {
        toast.error(response.message, { autoClose: 2500 });
        return;
      }

      if (response.temporaryPassword) {
        setTemporaryPassword(response.temporaryPassword);
        toast.warning(response.message, { autoClose: 6000 });
      } else {
        toast.success(response.message, { autoClose: 4000 });
        setSelectedUser(null);
      }

      router.refresh();
    } catch {
      toast.error("Could not reset the password.", { autoClose: 2500 });
    } finally {
      setIsResetting(false);
    }
  };

  const copyTemporaryPassword = async () => {
    try {
      await navigator.clipboard.writeText(temporaryPassword);
      toast.success("Temporary password copied.");
    } catch {
      toast.error("Copy failed. Select and copy the password manually.");
    }
  };

  return (
    <div>
      {(isUpdating || isResetting) && <Spinner />}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <Table>
          <TableCaption>
            All team members. Reset a password to email a new temporary login.
          </TableCaption>
          <TableHeader className="bg-gray-50">
            <TableRow>
              {["Name", "Email", "Phone", "Role", "Active", "Action"].map(
                (heading) => (
                  <TableHead
                    key={heading}
                    className="text-center text-xs font-semibold uppercase tracking-wide text-gray-600"
                  >
                    {heading}
                  </TableHead>
                )
              )}
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.length > 0 ? (
              rows.map((item) => (
                <TableRow key={item._id} className="hover:bg-green-50/60">
                  <TableCell className="max-w-[180px] truncate text-center font-medium text-gray-800">
                    {item.name}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-center text-gray-600">
                    {item.email}
                  </TableCell>
                  <TableCell className="max-w-[150px] truncate text-center text-gray-600">
                    {item.phone || "-"}
                  </TableCell>
                  <TableCell className="text-center">
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium capitalize ${
                        item.role === "admin"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {item.role}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-center">
                      <CustomToggleButton
                        isActive={item.isActive || false}
                        setIsActive={(status) =>
                          handleToggle(item._id, status)
                        }
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-center">
                      {item._id === currentUserId ? (
                        <span className="text-xs font-medium text-gray-400">You</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openResetDialog(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition hover:border-green-700 hover:bg-green-50 hover:text-green-800"
                        >
                          <KeyRound size={13} />
                          Reset
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-sm text-gray-500"
                >
                  No team members found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-password-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="reset-password-title"
                  className="text-lg font-bold text-gray-900"
                >
                  Reset password
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  A temporary password will be sent to the user by email.
                </p>
              </div>
              <button
                type="button"
                onClick={closeResetDialog}
                aria-label="Close dialog"
                className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            {temporaryPassword ? (
              <div className="mt-5 space-y-4">
                <p className="text-sm leading-6 text-gray-600">
                  The email could not be sent. Share this temporary password with{" "}
                  <span className="font-semibold text-gray-800">
                    {selectedUser.name}
                  </span>{" "}
                  through a secure channel.
                </p>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-green-700 bg-green-50 px-4 py-3">
                  <code className="text-base font-bold tracking-wider text-gray-900">
                    {temporaryPassword}
                  </code>
                  <button
                    type="button"
                    onClick={copyTemporaryPassword}
                    aria-label="Copy temporary password"
                    className="rounded-lg p-2 text-green-800 transition hover:bg-green-100"
                  >
                    <Copy size={16} />
                  </button>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={closeResetDialog}
                    className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-sm font-semibold text-gray-800">
                    {selectedUser.name}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {selectedUser.email}
                  </p>
                </div>

                <p className="text-sm leading-6 text-gray-600">
                  The user must choose a new password immediately after signing in
                  with the temporary password.
                </p>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeResetDialog}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleResetPassword}
                    disabled={isResetting}
                    className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-green-800/60"
                  >
                    Send temporary password
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserListComponent;
