"use client";

import {
  sendMessageAction,
  updateComplaintAction,
  updateComplaintStatusAction
} from "@/actions/complaints";
import Conversation from "@/components/Admin/Conversation";
import Spinner from "@/components/Spinner/Spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintPriority } from "@/enums/complaintPriority";
import { complaintStatus } from "@/enums/complaintStatus";
import { IComplaint, IMessages } from "@/interfaces/interfaces";
import type { TeamMember } from "@/lib/types";
import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "react-toastify";

type ComplaintDetailProps = {
  complaint: IComplaint;
  members: TeamMember[];
  conversation: IMessages | null;
};

const ComplaintDetail = ({
  complaint,
  members,
  conversation
}: ComplaintDetailProps) => {
  const router = useRouter();
  const [status, setStatus] = useState<complaintStatus | "">(
    complaint.complaintStatus ?? ""
  );
  const [savedStatus, setSavedStatus] = useState<complaintStatus | "">(
    complaint.complaintStatus ?? ""
  );
  const [priority, setPriority] = useState<complaintPriority | "">(
    complaint.priority ?? ""
  );
  const [assignedTo, setAssignedTo] = useState(complaint.assignedTo ?? "");
  const [messages, setMessages] = useState<IMessages | null>(conversation);
  const [inputComment, setInputComment] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!inputComment.trim()) return;

    setIsSending(true);

    try {
      const response = await sendMessageAction({
        complaintId: complaint._id,
        message: inputComment.trim()
      });

      if (!response.success) {
        toast.error(response.message);
        return;
      }

      setMessages(response.conversation);
      setInputComment("");
      toast.success(response.message);
    } catch {
      toast.error("Could not send the message. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const handleUpdate = async () => {
    if (!isApproved) return;

    setIsUpdating(true);

    try {
      const statusChanged = Boolean(status) && status !== savedStatus;

      if (statusChanged && status) {
        const statusResponse = await updateComplaintStatusAction({
          complaintId: complaint._id,
          complaintStatus: status
        });

        if (!statusResponse.success) {
          toast.error(statusResponse.message, { autoClose: 3000 });
          return;
        }

        setSavedStatus(status);
      }

      const response = await updateComplaintAction({
        complaintId: complaint._id,
        priority: (priority || complaintPriority.low) as complaintPriority,
        assignedTo
      });

      if (!response.success) {
        toast.error(response.message, { autoClose: 2000 });
        return;
      }

      toast.success(
        statusChanged
          ? "Complaint status and details updated."
          : response.message,
        { autoClose: 2000 }
      );
      setPriority(response.complaint.priority ?? complaintPriority.low);
      setAssignedTo(response.complaint.assignedTo ?? "");
      setStatus(response.complaint.complaintStatus ?? "");
      setSavedStatus(response.complaint.complaintStatus ?? "");
      router.refresh();
    } catch {
      toast.error("Could not update the complaint. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const registeredAt = new Date(complaint.registrationTime);
  const canSend = inputComment.trim().length > 0 && !isSending;
  const approvalStatus =
    complaint.approvalStatus ?? complaintApprovalStatus.pending;
  const isApproved = approvalStatus === complaintApprovalStatus.approved;
  const isRejected = approvalStatus === complaintApprovalStatus.rejected;

  return (
    <div className="mx-auto mt-6 max-w-3xl pb-10">
      {(isUpdating || isSending) && <Spinner />}

      <Card className="rounded-2xl border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-green-800">
            Complaint Details
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-800">
              Applicant
            </p>
            <div className="mt-3 flex flex-col gap-3 md:flex-row md:justify-between">
              <div>
                <Label className="text-gray-600">Name</Label>
                <p className="font-medium">{complaint.name || "Not provided"}</p>
              </div>
              <div>
                <Label className="text-gray-600">Department</Label>
                <p className="text-gray-700">
                  {complaint.department || "Not provided"}
                </p>
              </div>
              <div>
                <Label className="text-gray-600">Designation</Label>
                <p className="text-gray-700">
                  {complaint.designation || "Not provided"}
                </p>
              </div>
            </div>
          </div>

          <div className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-semibold uppercase tracking-wide text-green-800">
              Complaint
            </p>

            <div className="mt-3 flex flex-col gap-3 md:flex-row">
              <div className="md:w-1/3">
                <Label className="text-gray-600">Complaint ID</Label>
                <p className="break-all font-medium">{complaint._id}</p>
              </div>
              <div className="md:w-2/3">
                <Label className="text-gray-600">Description</Label>
                <p className="text-gray-700">
                  {complaint.complaint || "No description provided"}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  isApproved
                    ? "bg-green-100 text-green-800"
                    : isRejected
                      ? "bg-red-100 text-red-800"
                      : "bg-blue-100 text-blue-800"
                }`}
              >
                Approval: {approvalStatus}
              </span>
              {complaint.reviewedAt && (
                <span className="text-xs text-gray-500">
                  Reviewed on{" "}
                  {new Date(complaint.reviewedAt).toLocaleDateString()}
                </span>
              )}
              {isRejected && complaint.rejectionReason?.trim() && (
                <span className="text-xs text-red-700">
                  Reason: {complaint.rejectionReason}
                </span>
              )}
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <Label className="my-2">Status</Label>
                <Select
                  value={status}
                  onValueChange={(value: complaintStatus) => setStatus(value)}
                  disabled={!isApproved}
                >
                  <SelectTrigger className="mt-1 w-full bg-white">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(complaintStatus).map((option) => (
                      <SelectItem
                        key={option}
                        value={option}
                        disabled={
                          option === complaintStatus.closed &&
                          savedStatus !== complaintStatus.resolved
                        }
                      >
                        {option.replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!isApproved ? (
                  <p className="mt-1.5 text-xs text-gray-500">
                    Approve this complaint before changing its status.
                  </p>
                ) : (
                  savedStatus !== complaintStatus.resolved && (
                    <p className="mt-1.5 text-xs text-gray-500">
                      A complaint can only be closed after it has been resolved.
                    </p>
                  )
                )}
              </div>

              {isApproved ? (
                <>
                  <div>
                    <Label className="my-2">Priority</Label>
                    <Select
                      value={priority}
                      onValueChange={(value: complaintPriority) =>
                        setPriority(value)
                      }
                    >
                      <SelectTrigger className="mt-1 w-full border bg-white">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(complaintPriority).map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="my-2">Assign to</Label>
                    <Select
                      value={assignedTo}
                      onValueChange={(value) => setAssignedTo(value)}
                    >
                      <SelectTrigger className="mt-1 w-full border bg-white">
                        <SelectValue placeholder="Select a team member" />
                      </SelectTrigger>
                      <SelectContent>
                        {members.map((member) => (
                          <SelectItem key={member._id} value={member._id}>
                            {member.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 md:col-span-2">
                  <p className="text-sm font-medium text-gray-700">
                    {isRejected
                      ? "This complaint was rejected."
                      : "This complaint is awaiting approval."}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {isRejected
                      ? "It cannot be assigned to the team. Open Manage Complaints to review the decision."
                      : "Approve it from Manage Complaints before setting a priority or assigning a team member."}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex w-full flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-lg font-semibold text-green-800">Messages</p>

            <div className="mt-2">
              <Conversation messages={messages} />
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-gray-100 pt-3">
              <input
                value={inputComment}
                type="text"
                onChange={(event) => setInputComment(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSend();
                }}
                className="flex-1 rounded-full border border-gray-300 p-2 px-4 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100"
                placeholder="Type your message..."
              />
              <button
                type="button"
                disabled={!canSend}
                onClick={handleSend}
                aria-label="Send message"
                className={`rounded-full p-3 text-white transition ${
                  canSend
                    ? "bg-green-800 hover:bg-green-900"
                    : "cursor-not-allowed bg-gray-300"
                }`}
              >
                <Send size={18} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-sm text-gray-500">
            <span className="font-semibold uppercase">Registration time</span>
            <span>{registeredAt.toDateString()}</span>
            <span>{registeredAt.toTimeString()}</span>
          </div>

          {isApproved && (
            <div className="flex justify-end pt-2">
              <Button
                onClick={handleUpdate}
                disabled={isUpdating}
                className="rounded-lg bg-green-800 px-6 py-2 text-white transition hover:bg-green-900 disabled:bg-green-800/60"
              >
                {isUpdating ? "Updating..." : "Update changes"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ComplaintDetail;
