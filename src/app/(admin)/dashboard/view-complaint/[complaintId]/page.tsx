"use client";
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
import { complaintPriority } from "@/enums/complaintPriority";
import { complaintStatus } from "@/enums/complaintStatus";
import {
  useGetAllMessagesQuery,
  useSendMessageMutation,
  useUpdateComplaintMutation
} from "@/features/complaintApi";
import { useComplaintStore } from "@/features/store";
import { useUserStore } from "@/features/UserStore";
import { Send } from "lucide-react";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const Page = () => {
  const params = useParams();
  const complaintId = params?.complaintId as string;
  const { complaints } = useComplaintStore();
  const { users } = useUserStore();

  const singleComplaint =
    complaints.find((item) => item._id === complaintId) ?? null;

  const [status, setStatus] = useState<complaintStatus | "">("");
  const [priority, setPriority] = useState<complaintPriority | "">("");
  const [assignedTo, setAssignedTo] = useState("");
  const [inputComment, setInputComment] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const [updateComplaint] = useUpdateComplaintMutation();
  const [sendMessage] = useSendMessageMutation();
  const { data: messagesData, isFetching: isMessagesFetching } =
    useGetAllMessagesQuery(
      { complaintId },
      { skip: !complaintId }
    );

  useEffect(() => {
    if (!singleComplaint) return;
    setStatus(singleComplaint.complaintStatus ?? "");
    setPriority(singleComplaint.priority ?? "");
    setAssignedTo(singleComplaint.assignedTo ?? "");
  }, [singleComplaint]);

  const handleSend = async () => {
    if (!singleComplaint || !inputComment.trim()) return;

    setIsSending(true);

    try {
      const response = await sendMessage({
        complaintId: singleComplaint._id,
        message: inputComment.trim()
      }).unwrap();

      toast.success(response.message ?? "Message sent.");
      setInputComment("");
    } catch {
      toast.error("Could not send the message. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const handleUpdate = async () => {
    if (!singleComplaint) return;

    setIsUpdating(true);

    try {
      const response = await updateComplaint({
        complaintId: singleComplaint._id,
        priority: (priority || complaintPriority.low) as complaintPriority,
        assignedTo
      }).unwrap();

      if (response.success) {
        toast.success(response.message, { autoClose: 2000 });
        setPriority(response.complaint.priority ?? complaintPriority.low);
        setAssignedTo(response.complaint.assignedTo ?? "");
      } else {
        toast.error(response.message, { autoClose: 2000 });
      }
    } catch {
      toast.error("Could not update the complaint. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (!singleComplaint) {
    return (
      <p className="mt-10 text-center text-gray-500">
        No complaint found with this ID.
      </p>
    );
  }

  const registeredAt = new Date(singleComplaint.registrationTime);
  const canSend = inputComment.trim().length > 0 && !isSending;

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
                <p className="font-medium">
                  {singleComplaint.name || "Not provided"}
                </p>
              </div>
              <div>
                <Label className="text-gray-600">Department</Label>
                <p className="text-gray-700">
                  {singleComplaint.department || "Not provided"}
                </p>
              </div>
              <div>
                <Label className="text-gray-600">Designation</Label>
                <p className="text-gray-700">
                  {singleComplaint.designation || "Not provided"}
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
                <p className="break-all font-medium">{singleComplaint._id}</p>
              </div>
              <div className="md:w-2/3">
                <Label className="text-gray-600">Description</Label>
                <p className="text-gray-700">
                  {singleComplaint.complaint || "No description provided"}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <Label className="my-2">Status</Label>
                <Select
                  value={status}
                  disabled
                  onValueChange={(value: complaintStatus) => setStatus(value)}
                >
                  <SelectTrigger className="mt-1 w-full bg-white">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(complaintStatus).map((option) => (
                      <SelectItem key={option} value={option}>
                        {option.replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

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
                    {users.map((user) => (
                      <SelectItem
                        key={user._id ?? user.name}
                        value={user._id ?? ""}
                      >
                        {user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-lg font-semibold text-green-800">Messages</p>

            <div className="mt-2">
              {isMessagesFetching ? (
                <p className="py-6 text-center text-sm text-gray-500">
                  Loading messages...
                </p>
              ) : (
                <Conversation messages={messagesData?.conversation ?? null} />
              )}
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
            <span className="font-semibold uppercase">
              Registration time
            </span>
            <span>{registeredAt.toDateString()}</span>
            <span>{registeredAt.toTimeString()}</span>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              onClick={handleUpdate}
              disabled={isUpdating}
              className="rounded-lg bg-green-800 px-6 py-2 text-white transition hover:bg-green-900 disabled:bg-green-800/60"
            >
              {isUpdating ? "Updating..." : "Update changes"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Page;
