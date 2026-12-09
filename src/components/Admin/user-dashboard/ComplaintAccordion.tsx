"use client";

import {
  sendMessageAction,
  updateComplaintStatusAction
} from "@/actions/complaints";
import Conversation from "@/components/Admin/Conversation";
import Spinner from "@/components/Spinner/Spinner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { complaintStatus } from "@/enums/complaintStatus";
import { IComplaint, IMessages } from "@/interfaces/interfaces";
import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

interface ComplaintAccordionProps {
  complaint: IComplaint;
  conversation: IMessages | null;
}

const statusColor = (status?: complaintStatus) => {
  switch (status) {
    case complaintStatus.resolved:
    case complaintStatus.closed:
      return "border-green-200 bg-green-50 hover:bg-green-100";
    case complaintStatus.in_progress:
      return "border-amber-200 bg-amber-50 hover:bg-amber-100";
    case complaintStatus.pending:
      return "border-blue-200 bg-blue-50 hover:bg-blue-100";
    case complaintStatus.incomplete:
      return "border-red-200 bg-red-50 hover:bg-red-100";
    default:
      return "border-gray-200 bg-white hover:bg-gray-50";
  }
};

const ComplaintAccordion = ({
  complaint,
  conversation
}: ComplaintAccordionProps) => {
  const router = useRouter();
  const [status, setStatus] = useState<complaintStatus | "">(
    complaint.complaintStatus ?? ""
  );
  const [messages, setMessages] = useState<IMessages | null>(conversation);
  const [inputComment, setInputComment] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setStatus(complaint.complaintStatus ?? "");
  }, [complaint.complaintStatus]);

  useEffect(() => {
    setMessages(conversation);
  }, [conversation]);

  const handleUpdate = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!status) {
      toast.error("Please select a status first.");
      return;
    }

    setIsUpdating(true);

    try {
      const response = await updateComplaintStatusAction({
        complaintId: complaint._id,
        complaintStatus: status
      });

      if (response.success) {
        toast.success(response.message, { autoClose: 2000 });
        router.refresh();
      } else {
        toast.error(response.message, { autoClose: 2000 });
      }
    } catch {
      toast.error("Could not update the complaint status.");
    } finally {
      setIsUpdating(false);
    }
  };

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
      toast.error("Could not send the message.");
    } finally {
      setIsSending(false);
    }
  };

  const registeredAt = new Date(complaint.registrationTime);
  const canSend = inputComment.trim().length > 0 && !isSending;
  const displayStatus = status || complaint.complaintStatus;

  return (
    <Accordion
      type="single"
      collapsible
      className={`rounded-lg border px-4 transition ${statusColor(
        displayStatus
      )}`}
    >
      {(isUpdating || isSending) && <Spinner />}
      <AccordionItem value="complaint" className="border-none">
        <AccordionTrigger className="hover:no-underline">
          <div className="flex w-full items-center justify-between gap-4 pr-2 text-left">
            <div className="min-w-0">
              <span className="block truncate text-sm font-medium text-gray-800">
                 {complaint.complaint}
              </span>
              <span className="text-xs text-gray-500">
                {complaint.department}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="rounded bg-white/70 px-2 py-1 text-xs font-medium text-gray-700">
                {complaint.complaintType}
              </span>
              <span className="rounded bg-white/70 px-2 py-1 text-xs font-semibold capitalize text-gray-700">
                {displayStatus?.replace("_", " ") ?? "Unknown"}
              </span>
            </div>
          </div>
        </AccordionTrigger>

        <AccordionContent>
          <Card className="rounded-2xl border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-green-800">
                Complaint details
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4">
                <p className="text-sm font-semibold uppercase tracking-wide text-green-800">
                  Applicant
                </p>
                <div className="mt-3 flex flex-col gap-3 md:flex-row md:justify-between">
                  <div>
                    <Label className="text-gray-600">Name</Label>
                    <p className="font-medium">{complaint.name}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Department</Label>
                    <p className="text-gray-700">{complaint.department}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Designation</Label>
                    <p className="text-gray-700">
                      {complaint.designation || "Not provided"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Complaint Type</Label>
                    <p className="text-gray-700">{complaint.complaintType}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-3 md:flex-row">
                  <div className="md:w-1/3">
                    <Label className="text-gray-600">Complaint ID</Label>
                    <p className="break-all font-medium">{complaint._id}</p>
                  </div>
                  <div className="md:w-2/3">
                    <Label className="text-gray-600">Description</Label>
                    <p className="text-gray-700">{complaint.complaint}</p>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <Label className="my-2">Status</Label>
                    <Select
                      value={status}
                      onValueChange={(value: complaintStatus) =>
                        setStatus(value)
                      }
                    >
                      <SelectTrigger className="mt-1 w-full bg-white">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(complaintStatus).map((option) => (
                          <SelectItem
                            key={option}
                            value={option}
                            disabled={option === complaintStatus.closed}
                          >
                            {option.replace("_", " ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="my-2">Priority</Label>
                    <Select value={complaint.priority ?? ""} disabled>
                      <SelectTrigger className="mt-1 w-full border bg-white">
                        <SelectValue placeholder="Not set" />
                      </SelectTrigger>
                      <SelectContent>
                        {complaint.priority && (
                          <SelectItem value={complaint.priority}>
                            {complaint.priority}
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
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
                    disabled={isSending}
                    onChange={(event) => setInputComment(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") handleSend();
                    }}
                    className="flex-1 rounded-full border border-gray-300 px-4 py-2 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-100 disabled:bg-gray-100"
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
                <button
                  type="button"
                  onClick={handleUpdate}
                  disabled={isUpdating}
                  className="rounded-lg bg-green-800 px-6 py-2 text-sm font-medium text-white transition hover:bg-green-900 disabled:bg-green-800/60"
                >
                  {isUpdating ? "Updating..." : "Update changes"}
                </button>
              </div>
            </CardContent>
          </Card>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default ComplaintAccordion;
