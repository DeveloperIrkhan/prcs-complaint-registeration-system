"use client";

import {
  reviewComplaintAction,
  updateComplaintAction,
} from "@/actions/complaints";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintPriority } from "@/enums/complaintPriority";
import { complaintStatus } from "@/enums/complaintStatus";
import { IComplaint } from "@/interfaces/interfaces";
import type { TeamMember } from "@/lib/types";
import { Check, ChevronLeft, ChevronRight, Eye, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

interface ComplaintsTableProps {
  complaints: IComplaint[];
  members: TeamMember[];
}

type ReviewDecision =
  | complaintApprovalStatus.approved
  | complaintApprovalStatus.rejected;

const pageSize = 10;

const priorityStyles: Record<string, string> = {
  [complaintPriority.low]: "bg-green-100 text-green-800",
  [complaintPriority.medium]: "bg-pink-100 text-pink-800",
  [complaintPriority.high]: "bg-amber-100 text-amber-800",
  [complaintPriority.critical]: "bg-red-100 text-red-800",
};

const statusStyles: Record<string, string> = {
  [complaintStatus.pending]: "bg-blue-100 text-blue-800",
  [complaintStatus.incomplete]: "bg-gray-100 text-gray-700",
  [complaintStatus.in_progress]: "bg-amber-100 text-amber-800",
  [complaintStatus.resolved]: "bg-green-100 text-green-800",
  [complaintStatus.closed]: "bg-green-100 text-green-800",
};

const getApprovalStatus = (complaint: IComplaint) =>
  complaint.approvalStatus ?? complaintApprovalStatus.pending;

const ViewLink = ({ complaint }: { complaint: IComplaint }) => (
  <Link
    href={`/dashboard/view-complaint/${complaint._id}`}
    aria-label={`View complaint from ${complaint.name}`}
    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-green-200 bg-green-50 text-green-800 transition hover:bg-green-800 hover:text-white"
  >
    <Eye size={16} />
  </Link>
);

type TablePaginationProps = {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  currentCount: number;
  onChange: (page: number) => void;
};

const TablePagination = ({
  currentPage,
  totalPages,
  totalItems,
  currentCount,
  onChange,
}: TablePaginationProps) => (
  <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 text-sm text-gray-600 sm:flex-row">
    <p>
      Showing {currentCount === 0 ? 0 : (currentPage - 1) * pageSize + 1}
      {" - "}
      {Math.min(currentPage * pageSize, totalItems)} of {totalItems}
    </p>

    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 font-medium text-gray-700 transition hover:border-green-700 hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft size={16} /> Previous
      </button>
      <span className="px-2">
        {currentPage} / {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 font-medium text-gray-700 transition hover:border-green-700 hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next <ChevronRight size={16} />
      </button>
    </div>
  </div>
);

type ApprovedRowProps = {
  complaint: IComplaint;
  members: TeamMember[];
  assignedName?: string;
  onSaved: () => void;
};

const ApprovedRow = ({
  complaint,
  members,
  assignedName,
  onSaved,
}: ApprovedRowProps) => {
  const [priority, setPriority] = useState<complaintPriority>(
    complaint.priority ?? complaintPriority.low,
  );
  const [assignedTo, setAssignedTo] = useState(complaint.assignedTo ?? "");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setPriority(complaint.priority ?? complaintPriority.low);
    setAssignedTo(complaint.assignedTo ?? "");
  }, [complaint.priority, complaint.assignedTo]);

  const isDirty =
    priority !== (complaint.priority ?? complaintPriority.low) ||
    assignedTo !== (complaint.assignedTo ?? "");

  const handleSave = async () => {
    setIsSaving(true);

    try {
      const response = await updateComplaintAction({
        complaintId: complaint._id,
        priority,
        assignedTo,
      });

      if (!response.success) {
        toast.error(response.message, { autoClose: 3000 });
        return;
      }

      toast.success(response.message, { autoClose: 2000 });
      onSaved();
    } catch {
      toast.error("Could not update the complaint. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <TableRow className="hover:bg-green-50/60">
      <TableCell className="max-w-[220px] text-center">
        <p className="truncate font-medium text-gray-800">{complaint.name}</p>
        <p className="truncate text-xs text-gray-500">{complaint.email}</p>
      </TableCell>
      <TableCell className="max-w-[160px] truncate text-center text-gray-600">
        {complaint.complaintType}
      </TableCell>
      <TableCell className="text-center">
        <select
          value={priority}
          disabled={isSaving}
          onChange={(event) =>
            setPriority(event.target.value as complaintPriority)
          }
          className={`w-full rounded-lg border px-2 py-1.5 text-xs font-semibold capitalize focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100 ${
            priorityStyles[priority] ?? "border-gray-300 bg-white text-gray-700"
          }`}
        >
          {Object.values(complaintPriority).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </TableCell>
      <TableCell className="text-center">
        <select
          value={assignedTo}
          disabled={isSaving}
          onChange={(event) => setAssignedTo(event.target.value)}
          className="w-full min-w-34 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-700 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
        >
          <option value="">Unassigned</option>
          {members
            .filter((member) => member.role?.toLowerCase() === "technician")
            .map((member) => (
              <option key={member._id} value={member._id}>
                {member.name}
              </option>
            ))}
        </select>
        <p className="mt-1 truncate text-[11px] text-gray-400">
          {assignedTo ? (assignedName ?? "Assigned") : "Not assigned yet"}
        </p>
      </TableCell>
      <TableCell className="text-center">
        <span
          className={`inline-flex w-full items-center justify-center rounded px-2 py-1 text-xs font-medium capitalize ${
            statusStyles[complaint.complaintStatus ?? ""] ??
            "bg-gray-100 text-gray-700"
          }`}
        >
          {complaint.complaintStatus?.replace("_", " ") ?? "Unknown"}
        </span>
      </TableCell>
      <TableCell className="text-center text-gray-600">
        {new Date(complaint.registrationTime).toLocaleDateString()}
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !isDirty}
            className="inline-flex items-center justify-center rounded-lg bg-green-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          <ViewLink complaint={complaint} />
        </div>
      </TableCell>
    </TableRow>
  );
};

const ComplaintsTable = ({ complaints, members }: ComplaintsTableProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const statusFilter = searchParams.get("status") ?? "all";
  const pageParam = Number(searchParams.get("page") ?? "1");
  const approvedPageParam = Number(searchParams.get("approvedPage") ?? "1");
  const page =
    Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;
  const approvedPage =
    Number.isFinite(approvedPageParam) && approvedPageParam > 0
      ? Math.floor(approvedPageParam)
      : 1;

  const [searchInput, setSearchInput] = useState(query);
  const [reviewTarget, setReviewTarget] = useState<IComplaint | null>(null);
  const [reviewDecision, setReviewDecision] = useState<ReviewDecision | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [isReviewing, setIsReviewing] = useState(false);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextQuery = searchInput.trim();

      if (nextQuery === query) return;

      const params = new URLSearchParams(searchParams.toString());

      if (nextQuery) params.set("q", nextQuery);
      else params.delete("q");

      params.delete("page");
      params.delete("approvedPage");

      const next = params.toString();
      router.replace(next ? `${pathname}?${next}` : pathname, {
        scroll: false,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, query, pathname, router, searchParams]);

  const userNames = useMemo(() => {
    return members.reduce<Record<string, string>>((lookup, user) => {
      lookup[user._id] = user.name;
      return lookup;
    }, {});
  }, [members]);

  const {
    pendingComplaints,
    rejectedComplaints,
    approvedComplaints,
    approvedCount,
  } = useMemo(() => {
    const search = query.toLowerCase();

    const matched = [...complaints]
      .filter((item) => {
        if (!search) return true;

        const assignedName = item.assignedTo
          ? (userNames[item.assignedTo] ?? "")
          : "";

        return [
          item.name,
          item.email,
          item.department,
          item.complaintType,
          item.complaintStatus,
          item.approvalStatus,
          item.priority,
          assignedName,
        ]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(search));
      })
      .sort(
        (a, b) =>
          new Date(b.registrationTime).getTime() -
          new Date(a.registrationTime).getTime(),
      );

    const matchedApproved = matched.filter(
      (item) => getApprovalStatus(item) === complaintApprovalStatus.approved,
    );

    return {
      pendingComplaints: matched.filter(
        (item) => getApprovalStatus(item) === complaintApprovalStatus.pending,
      ),
      rejectedComplaints: matched.filter(
        (item) => getApprovalStatus(item) === complaintApprovalStatus.rejected,
      ),
      approvedComplaints: matchedApproved.filter(
        (item) =>
          statusFilter === "all" || item.complaintStatus === statusFilter,
      ),
      approvedCount: matchedApproved.length,
    };
  }, [complaints, query, statusFilter, userNames]);

  const pendingTotalPages = Math.max(
    1,
    Math.ceil(pendingComplaints.length / pageSize),
  );
  const currentPendingPage = Math.min(page, pendingTotalPages);
  const paginatedPending = pendingComplaints.slice(
    (currentPendingPage - 1) * pageSize,
    currentPendingPage * pageSize,
  );

  const approvedTotalPages = Math.max(
    1,
    Math.ceil(approvedComplaints.length / pageSize),
  );
  const currentApprovedPage = Math.min(approvedPage, approvedTotalPages);
  const paginatedApproved = approvedComplaints.slice(
    (currentApprovedPage - 1) * pageSize,
    currentApprovedPage * pageSize,
  );

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    });

    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  };

  const openReview = (complaint: IComplaint, decision: ReviewDecision) => {
    setReviewTarget(complaint);
    setReviewDecision(decision);
    setRejectionReason("");
  };

  const closeReview = () => {
    if (isReviewing) return;

    setReviewTarget(null);
    setReviewDecision(null);
    setRejectionReason("");
  };

  const handleConfirmReview = async () => {
    if (!reviewTarget || !reviewDecision) return;

    setIsReviewing(true);

    try {
      const response = await reviewComplaintAction({
        complaintId: reviewTarget._id,
        decision: reviewDecision,
        reason:
          reviewDecision === complaintApprovalStatus.rejected
            ? rejectionReason
            : undefined,
      });

      if (!response.success) {
        toast.error(response.message, { autoClose: 3000 });
        return;
      }

      toast.success(response.message, { autoClose: 3500 });
      setReviewTarget(null);
      setReviewDecision(null);
      setRejectionReason("");
      router.refresh();
    } catch {
      toast.error("Could not review the complaint. Please try again.");
    } finally {
      setIsReviewing(false);
    }
  };

  const isApprove = reviewDecision === complaintApprovalStatus.approved;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search complaints"
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-800">
            {pendingComplaints.length} awaiting approval
          </span>
          <span className="rounded-full bg-green-50 px-3 py-1 text-green-800">
            {approvedCount} approved
          </span>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-gray-100 bg-gray-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-green-800">
              Latest Complaints
            </h2>
            <p className="text-xs text-gray-500">
              Approve or reject newly registered complaints before assignment.
            </p>
          </div>
          <span className="text-xs font-semibold text-gray-500">
            {pendingComplaints.length} pending
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                {["Applicant", "Type", "Registered", "Decision", "View"].map(
                  (heading) => (
                    <TableHead
                      key={heading}
                      className="text-center text-xs font-semibold uppercase tracking-wide text-gray-600"
                    >
                      {heading}
                    </TableHead>
                  ),
                )}
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedPending.length > 0 ? (
                paginatedPending.map((item) => (
                  <TableRow key={item._id} className="hover:bg-blue-50/40">
                    <TableCell className="max-w-60 text-center">
                      <p className="truncate font-medium text-gray-800">
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {item.email}
                      </p>
                      <p className="truncate text-xs text-gray-400">
                        {item.department}
                      </p>
                    </TableCell>
                    <TableCell className="max-w-40 truncate text-center text-gray-600">
                      {item.complaintType}
                    </TableCell>
                    <TableCell className="text-center text-gray-600">
                      {new Date(item.registrationTime).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openReview(item, complaintApprovalStatus.approved)
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-green-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-900"
                        >
                          <Check size={14} /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openReview(item, complaintApprovalStatus.rejected)
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                        >
                          <X size={14} /> Reject
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <ViewLink complaint={item} />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-10 text-center text-sm text-gray-500"
                  >
                    No complaints are waiting for approval.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {pendingComplaints.length > pageSize && (
          <TablePagination
            currentPage={currentPendingPage}
            totalPages={pendingTotalPages}
            totalItems={pendingComplaints.length}
            currentCount={paginatedPending.length}
            onChange={(nextPage) => updateParams({ page: String(nextPage) })}
          />
        )}

        {rejectedComplaints.length > 0 && (
          <details className="border-t border-gray-100">
            <summary className="cursor-pointer select-none bg-red-50/60 px-4 py-3 text-sm font-semibold text-red-800">
              Rejected complaints ({rejectedComplaints.length})
            </summary>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    {["Applicant", "Type", "Rejected on", "Reason", "View"].map(
                      (heading) => (
                        <TableHead
                          key={heading}
                          className="text-center text-xs font-semibold uppercase tracking-wide text-gray-600"
                        >
                          {heading}
                        </TableHead>
                      ),
                    )}
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {rejectedComplaints.map((item) => (
                    <TableRow key={item._id} className="hover:bg-red-50/40">
                      <TableCell className="max-w-55 text-center">
                        <p className="truncate font-medium text-gray-800">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {item.email}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-37.5 truncate text-center text-gray-600">
                        {item.complaintType}
                      </TableCell>
                      <TableCell className="text-center text-gray-600">
                        {item.reviewedAt
                          ? new Date(item.reviewedAt).toLocaleDateString()
                          : new Date(
                              item.registrationTime,
                            ).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="max-w-60 text-center text-xs text-gray-600">
                        <span className="line-clamp-2">
                          {item.rejectionReason?.trim() || "No reason provided"}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <ViewLink complaint={item} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </details>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-green-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 bg-green-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-green-800">
              Approved Complaints
            </h2>
            <p className="text-xs text-gray-500">
              Set priority and assign approved complaints to your team.
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              updateParams({
                status:
                  event.target.value === "all" ? null : event.target.value,
                approvedPage: null,
              })
            }
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100 sm:w-48"
          >
            <option value="all">All statuses</option>
            {Object.values(complaintStatus).map((status) => (
              <option key={status} value={status}>
                {status.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                {[
                  "Applicant",
                  "Type",
                  "Priority",
                  "Assign to",
                  "Status",
                  "Registered",
                  "Action",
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
              {paginatedApproved.length > 0 ? (
                paginatedApproved.map((item) => (
                  <ApprovedRow
                    key={item._id}
                    complaint={item}
                    members={members}
                    assignedName={
                      item.assignedTo ? userNames[item.assignedTo] : undefined
                    }
                    onSaved={() => router.refresh()}
                  />
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-10 text-center text-sm text-gray-500"
                  >
                    No approved complaints yet. Approve a complaint above to
                    assign it to your team.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {approvedComplaints.length > pageSize && (
          <TablePagination
            currentPage={currentApprovedPage}
            totalPages={approvedTotalPages}
            totalItems={approvedComplaints.length}
            currentCount={paginatedApproved.length}
            onChange={(nextPage) =>
              updateParams({ approvedPage: String(nextPage) })
            }
          />
        )}
      </section>

      {reviewTarget && reviewDecision && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
            <div
              className={`px-5 py-4 ${
                isApprove ? "bg-green-800" : "bg-red-700"
              }`}
            >
              <h3 className="text-lg font-semibold text-white">
                {isApprove ? "Approve complaint" : "Reject complaint"}
              </h3>
              <p
                className={`mt-1 text-xs ${
                  isApprove ? "text-green-100" : "text-red-100"
                }`}
              >
                {reviewTarget.name} · {reviewTarget.complaintType}
              </p>
            </div>

            <div className="space-y-4 px-5 py-5">
              <p className="text-sm leading-6 text-gray-600">
                {isApprove
                  ? "This complaint will move to the approved section where you can set its priority and assign it to a team member."
                  : "This complaint will be rejected and removed from the approved section. The applicant will be notified by email."}
              </p>

              {!isApprove && (
                <div>
                  <label
                    htmlFor="rejection-reason"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Reason (optional)
                  </label>
                  <textarea
                    id="rejection-reason"
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    rows={3}
                    maxLength={500}
                    placeholder="Explain why this complaint is being rejected..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeReview}
                  disabled={isReviewing}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReview}
                  disabled={isReviewing}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60 ${
                    isApprove
                      ? "bg-green-800 hover:bg-green-900"
                      : "bg-red-700 hover:bg-red-800"
                  }`}
                >
                  {isReviewing
                    ? "Please wait..."
                    : isApprove
                      ? "Confirm approval"
                      : "Confirm rejection"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-gray-400">
        Approved complaints are the only ones available for priority and team
        assignment.
      </p>
    </div>
  );
};

export default ComplaintsTable;
