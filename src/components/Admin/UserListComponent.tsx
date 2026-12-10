"use client";

import {
  createEmployeeAction,
  deleteEmployeeAction,
  resetUserPasswordAction,
  updateEmployeeAction,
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
import { userRole } from "@/enums/userRole";
import type { TeamMember } from "@/lib/types";
import { employeeSchema, firstValidationError } from "@/lib/validation";
import {
  AlertTriangle,
  Copy,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

type UserListComponentProps = {
  users: TeamMember[];
  currentUserId: string;
};

type EmployeeForm = {
  name: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  role: string;
};

type TemporaryPasswordState = {
  user: TeamMember;
  password: string;
  emailSent: boolean;
};

const emptyForm: EmployeeForm = {
  name: "",
  email: "",
  phone: "",
  designation: "",
  department: "",
  role: userRole.isEmployee
};

const roleOptions: { value: string; label: string }[] = [
  { value: userRole.isEmployee, label: "Employee" },
  { value: userRole.isTechnician, label: "Support Staff" },
  { value: userRole.isAdmin, label: "Administrator" }
];

const roleBadgeClass: Record<string, string> = {
  admin: "bg-green-100 text-green-800",
  technician: "bg-amber-100 text-amber-800",
  employee: "bg-gray-100 text-gray-700"
};

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-700 focus:ring-2 focus:ring-green-700/15";

const UserListComponent = ({ users, currentUserId }: UserListComponentProps) => {
  const router = useRouter();
  const [rows, setRows] = useState(users);
  const [isUpdating, setIsUpdating] = useState(false);
  const [busyAction, setBusyAction] = useState<null | "save" | "reset" | "delete">(
    null
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<TeamMember | null>(null);
  const [form, setForm] = useState<EmployeeForm>(emptyForm);
  const [resetTarget, setResetTarget] = useState<TeamMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);
  const [temporaryPassword, setTemporaryPassword] =
    useState<TemporaryPasswordState | null>(null);

  const isBusy = isUpdating || busyAction !== null;

  useEffect(() => {
    setRows(users);
  }, [users]);

  const setField = (field: keyof EmployeeForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const openCreateDialog = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEditDialog = (user: TeamMember) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email ?? "",
      phone: user.phone ?? "",
      designation: user.designation ?? "",
      department: user.department ?? "",
      role: user.role
    });
    setFormOpen(true);
  };

  const closeFormDialog = () => {
    if (busyAction === "save") return;
    setFormOpen(false);
    setEditingUser(null);
    setForm(emptyForm);
  };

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

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();

    const parsed = employeeSchema.safeParse(form);

    if (!parsed.success) {
      toast.error(firstValidationError(parsed.error));
      return;
    }

    setBusyAction("save");

    try {
      if (editingUser) {
        const response = await updateEmployeeAction({
          employeeId: editingUser._id,
          ...parsed.data
        });

        if (!response.success) {
          toast.error(response.message, { autoClose: 2500 });
          return;
        }

        toast.success(response.message, { autoClose: 1800 });
        setFormOpen(false);
        setEditingUser(null);
        setForm(emptyForm);
        router.refresh();
        return;
      }

      const response = await createEmployeeAction(parsed.data);

      if (!response.success) {
        toast.error(response.message, { autoClose: 2500 });
        return;
      }

      toast.success(response.message, { autoClose: 3000 });
      setFormOpen(false);
      setForm(emptyForm);
      setTemporaryPassword({
        user: response.employee,
        password: response.temporaryPassword,
        emailSent: response.emailSent
      });
      router.refresh();
    } catch {
      toast.error("Could not save the employee.", { autoClose: 2500 });
    } finally {
      setBusyAction(null);
    }
  };

  const handleResetPassword = async () => {
    if (!resetTarget?._id) return;

    setBusyAction("reset");

    try {
      const response = await resetUserPasswordAction(resetTarget._id);

      if (!response.success) {
        toast.error(response.message, { autoClose: 2500 });
        return;
      }

      if (response.temporaryPassword) {
        setTemporaryPassword({
          user: resetTarget,
          password: response.temporaryPassword,
          emailSent: false
        });
      } else {
        toast.success(response.message, { autoClose: 4000 });
      }

      setResetTarget(null);
      router.refresh();
    } catch {
      toast.error("Could not reset the password.", { autoClose: 2500 });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;

    setBusyAction("delete");

    try {
      const response = await deleteEmployeeAction(deleteTarget._id);

      if (!response.success) {
        toast.error(response.message, { autoClose: 2500 });
        return;
      }

      toast.success(response.message, { autoClose: 2000 });
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error("Could not delete the employee.", { autoClose: 2500 });
    } finally {
      setBusyAction(null);
    }
  };

  const copyTemporaryPassword = async () => {
    if (!temporaryPassword) return;

    try {
      await navigator.clipboard.writeText(temporaryPassword.password);
      toast.success("Temporary password copied.");
    } catch {
      toast.error("Copy failed. Select and copy the password manually.");
    }
  };

  const closeTemporaryPasswordDialog = () => {
    setTemporaryPassword(null);
  };

  return (
    <div>
      {isBusy && <Spinner />}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-500">
          {rows.length} {rows.length === 1 ? "employee" : "employees"} in the
          directory.
        </p>
        <button
          type="button"
          onClick={openCreateDialog}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-900"
        >
          <Plus size={16} />
          Add employee
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <Table>
          <TableCaption>
            Manage employee accounts. Adding an employee generates a temporary
            password that must be changed at first sign-in.
          </TableCaption>
          <TableHeader className="bg-gray-50">
            <TableRow>
              {[
                "Name",
                "Email",
                "Phone",
                "Designation",
                "Department",
                "Role",
                "Active",
                "Actions"
              ].map((heading) => (
                <TableHead
                  key={heading}
                  className="text-center text-xs font-semibold uppercase tracking-wide text-gray-600"
                >
                  {heading}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.length > 0 ? (
              rows.map((item) => (
                <TableRow key={item._id} className="hover:bg-green-50/60">
                  <TableCell className="max-w-[160px] truncate text-center font-medium text-gray-800">
                    {item.name}
                  </TableCell>
                  <TableCell className="max-w-[190px] truncate text-center text-gray-600">
                    {item.email || "-"}
                  </TableCell>
                  <TableCell className="max-w-[130px] truncate text-center text-gray-600">
                    {item.phone || "-"}
                  </TableCell>
                  <TableCell className="max-w-[140px] truncate text-center text-gray-600">
                    {item.designation || "-"}
                  </TableCell>
                  <TableCell className="max-w-[140px] truncate text-center text-gray-600">
                    {item.department || "-"}
                  </TableCell>
                  <TableCell className="text-center">
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium capitalize ${
                        roleBadgeClass[item.role] ?? "bg-gray-100 text-gray-700"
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
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditDialog(item)}
                        aria-label={`Edit ${item.name}`}
                        title="Edit"
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2 py-1.5 text-xs font-semibold text-gray-700 transition hover:border-green-700 hover:bg-green-50 hover:text-green-800"
                      >
                        <Pencil size={13} />
                        Edit
                      </button>

                      {item._id === currentUserId ? (
                        <span className="rounded-lg px-2 py-1.5 text-xs font-medium text-gray-400">
                          You
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setResetTarget(item)}
                            aria-label={`Reset password for ${item.name}`}
                            title="Reset password"
                            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2 py-1.5 text-xs font-semibold text-gray-700 transition hover:border-green-700 hover:bg-green-50 hover:text-green-800"
                          >
                            <KeyRound size={13} />
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.name}`}
                            title="Delete employee"
                            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2 py-1.5 text-xs font-semibold text-gray-700 transition hover:border-red-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-10 text-center text-sm text-gray-500"
                >
                  No employees found. Add the first one to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="employee-form-title"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="employee-form-title"
                  className="text-lg font-bold text-gray-900"
                >
                  {editingUser ? "Edit employee" : "Add employee"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {editingUser
                    ? "Update the employee's profile and access level."
                    : "A temporary password is generated and emailed automatically."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeFormDialog}
                aria-label="Close dialog"
                className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Full name <span className="text-red-500">*</span>
                </span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  placeholder="e.g. Ayesha Khan"
                  required
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Email address <span className="text-red-500">*</span>
                </span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setField("email", event.target.value)}
                  placeholder="name@ihra.gov.pk"
                  required
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Phone number
                </span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(event) => setField("phone", event.target.value)}
                  placeholder="03xx xxxxxxx"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Designation <span className="text-red-500">*</span>
                </span>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(event) => setField("designation", event.target.value)}
                  placeholder="e.g. IT Officer"
                  required
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Department <span className="text-red-500">*</span>
                </span>
                <input
                  type="text"
                  value={form.department}
                  onChange={(event) => setField("department", event.target.value)}
                  placeholder="e.g. Accounts"
                  required
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700">
                  Role <span className="text-red-500">*</span>
                </span>
                <select
                  value={form.role}
                  onChange={(event) => setField("role", event.target.value)}
                  className={inputClass}
                >
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeFormDialog}
                disabled={busyAction === "save"}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction === "save"}
                className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-green-800/60"
              >
                {busyAction === "save" && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {editingUser ? "Save changes" : "Add employee"}
              </button>
            </div>
          </form>
        </div>
      )}

      {resetTarget && (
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
                  A temporary password will be sent to the employee by email.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                aria-label="Close dialog"
                className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm font-semibold text-gray-800">
                  {resetTarget.name}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {resetTarget.email}
                </p>
              </div>

              <p className="text-sm leading-6 text-gray-600">
                The employee must choose a new password immediately after signing in
                with the temporary password.
              </p>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={busyAction === "reset"}
                  className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-green-800/60"
                >
                  {busyAction === "reset" && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Send temporary password
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-employee-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={20} />
              </span>
              <div>
                <h2
                  id="delete-employee-title"
                  className="text-lg font-bold text-gray-900"
                >
                  Delete employee
                </h2>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  <span className="font-semibold text-gray-800">
                    {deleteTarget.name}
                  </span>{" "}
                  will be permanently removed. Their assigned complaints will become
                  unassigned. This cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={busyAction === "delete"}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-600/60"
              >
                {busyAction === "delete" && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {temporaryPassword && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="temporary-password-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="temporary-password-title"
                  className="text-lg font-bold text-gray-900"
                >
                  Temporary password
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {temporaryPassword.emailSent
                    ? "The password was also emailed to the employee."
                    : "The email could not be sent. Share this password securely."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeTemporaryPasswordDialog}
                aria-label="Close dialog"
                className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm font-semibold text-gray-800">
                  {temporaryPassword.user.name}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {temporaryPassword.user.email}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-green-700 bg-green-50 px-4 py-3">
                <code className="text-base font-bold tracking-wider text-gray-900">
                  {temporaryPassword.password}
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

              <p className="text-xs leading-5 text-gray-500">
                The employee will be asked to choose a new password immediately after
                signing in.
              </p>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={closeTemporaryPasswordDialog}
                  className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-900"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserListComponent;
