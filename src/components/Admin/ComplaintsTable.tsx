"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { useUserStore } from "@/features/UserStore";
import { complaintPriority } from "@/enums/complaintPriority";
import { complaintStatus } from "@/enums/complaintStatus";
import { IComplaint } from "@/interfaces/interfaces";
import { ChevronLeft, ChevronRight, Eye, Search } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";

interface ComplaintsTableProps {
  complaints: IComplaint[];
}

const pageSize = 10;

const priorityStyles: Record<string, string> = {
  [complaintPriority.low]: "bg-green-100 text-green-800",
  [complaintPriority.medium]: "bg-pink-100 text-pink-800",
  [complaintPriority.high]: "bg-amber-100 text-amber-800",
  [complaintPriority.critical]: "bg-red-100 text-red-800"
};

const statusStyles: Record<string, string> = {
  [complaintStatus.pending]: "bg-blue-100 text-blue-800",
  [complaintStatus.incomplete]: "bg-gray-100 text-gray-700",
  [complaintStatus.in_progress]: "bg-amber-100 text-amber-800",
  [complaintStatus.resolved]: "bg-green-100 text-green-800",
  [complaintStatus.closed]: "bg-green-100 text-green-800"
};

const ComplaintsTable = ({ complaints }: ComplaintsTableProps) => {
  const { users } = useUserStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const userNames = useMemo(() => {
    return users.reduce<Record<string, string>>((lookup, user) => {
      if (user._id) lookup[user._id] = user.name;
      return lookup;
    }, {});
  }, [users]);

  const filteredComplaints = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...complaints]
      .filter((item) => {
        if (statusFilter !== "all" && item.complaintStatus !== statusFilter) {
          return false;
        }

        if (!query) return true;

        const assignedName = item.assignedTo
          ? userNames[item.assignedTo] ?? ""
          : "";

        return [
          item.name,
          item.complaintType,
          item.complaintStatus,
          item.priority,
          assignedName
        ]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(query));
      })
      .sort(
        (a, b) =>
          new Date(b.registrationTime).getTime() -
          new Date(a.registrationTime).getTime()
      );
  }, [complaints, search, statusFilter, userNames]);

  const totalPages = Math.max(1, Math.ceil(filteredComplaints.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedComplaints = filteredComplaints.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search complaints"
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-800 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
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

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              {[
                "Applicant",
                "Type",
                "Assigned to",
                "Status",
                "Priority",
                "Registered",
                "Action"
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
            {paginatedComplaints.length > 0 ? (
              paginatedComplaints.map((item) => (
                <TableRow key={item._id} className="hover:bg-green-50/60">
                  <TableCell className="max-w-[180px] truncate text-center font-medium text-gray-800">
                    {item.name}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-center text-gray-600">
                    {item.complaintType}
                  </TableCell>
                  <TableCell className="max-w-[150px] truncate text-center text-gray-600">
                    {item.assignedTo
                      ? userNames[item.assignedTo] ?? "Unassigned"
                      : "Unassigned"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex w-full items-center justify-center rounded px-2 py-1 text-xs font-medium capitalize ${
                        statusStyles[item.complaintStatus ?? ""] ??
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {item.complaintStatus?.replace("_", " ") ?? "Unknown"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex w-full items-center justify-center rounded px-2 py-1 text-xs font-semibold capitalize ${
                        priorityStyles[item.priority ?? ""] ??
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {item.priority ?? "Unknown"}
                    </span>
                  </TableCell>
                  <TableCell className="text-center text-gray-600">
                    {new Date(item.registrationTime).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-center">
                    <Link
                      href={`/dashboard/view-complaint/${item._id}`}
                      aria-label={`View complaint from ${item.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-green-200 bg-green-50 text-green-800 transition hover:bg-green-800 hover:text-white"
                    >
                      <Eye size={16} />
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-10 text-center text-sm text-gray-500"
                >
                  No complaints match your search.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 text-sm text-gray-600 sm:flex-row">
        <p>
          Showing{" "}
          {filteredComplaints.length === 0
            ? 0
            : (currentPage - 1) * pageSize + 1}
          {" - "}
          {Math.min(currentPage * pageSize, filteredComplaints.length)} of{" "}
          {filteredComplaints.length}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((value) => Math.max(1, value - 1))}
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
            onClick={() =>
              setPage((value) => Math.min(totalPages, value + 1))
            }
            disabled={currentPage === totalPages}
            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 font-medium text-gray-700 transition hover:border-green-700 hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComplaintsTable;
