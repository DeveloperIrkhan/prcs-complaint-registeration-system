"use server";

import { SenderType } from "@/enums/SenderType";
import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintPriority } from "@/enums/complaintPriority";
import { complaintStatus } from "@/enums/complaintStatus";
import {
  sendComplaintDecisionEmail,
  sendComplaintUpdateEmail,
  sendEmailAsync
} from "@/helpers/EmailSend";
import { getSessionUser } from "@/lib/auth";
import ConnectDbAsync from "@/lib/DbConnection";
import {
  complaintRegistrationSchema,
  firstValidationError
} from "@/lib/validation";
import Complaint from "@/models/complaint.model";
import {
  appendComplaintMessage,
  findComplaintById,
  findComplaintOwner,
  registerComplaint,
  updateComplaintApproval,
  updateComplaintAssignment,
  updateComplaintStatus
} from "@/services/complaints.service";
import { getAppSettings } from "@/services/settings.service";
import { getSessionUserById } from "@/services/users.service";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

function revalidateComplaintViews() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/manage-complaints");
  revalidatePath("/dashboard/view-complaints/[status]", "page");
  revalidatePath("/user-dashboard");
}

export async function registerComplaintAction(input: {
  complaintType: string;
  complaint: string;
}) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  const user = await getSessionUserById(session.id);

  if (!user || !user.isActive) {
    return {
      success: false as const,
      message: "Your account is not available. Please sign in again."
    };
  }

  if (!user.department) {
    return {
      success: false as const,
      message:
        "Your profile is missing a department. Ask an administrator to complete your profile."
    };
  }

  // Identity always comes from the signed-in employee, never from the client.
  const parsed = complaintRegistrationSchema.safeParse({
    name: user.name,
    email: user.email,
    phone: user.phone,
    designation: user.designation,
    department: user.department,
    complaintType: input.complaintType,
    complaint: input.complaint
  });

  if (!parsed.success) {
    return { success: false as const, message: firstValidationError(parsed.error) };
  }

  try {
    const settings = await getAppSettings();
    const enabledType = settings.complaintTypes.find(
      (type) => type.enabled && type.id === parsed.data.complaintType
    );

    if (!enabledType) {
      return {
        success: false as const,
        message: "Selected complaint type is not available. Please choose another type."
      };
    }

    const complaint = await registerComplaint({
      ...parsed.data,
      complaintType: enabledType.id
    });

    revalidateComplaintViews();

    if (!settings.notifications.notifyOnRegistered) {
      return {
        success: true as const,
        message: "Complaint registered successfully.",
        trackingId: complaint._id,
        emailSent: false,
        emailMessage: "Email notification is disabled in settings."
      };
    }

    try {
      await sendEmailAsync({
        userEmail: parsed.data.email,
        emailType: "Tracking",
        trackingId: complaint._id,
        fromEmail: settings.notifications.complaintFromEmail
      });

      return {
        success: true as const,
        message: "Complaint registered successfully.",
        trackingId: complaint._id,
        emailSent: true,
        emailMessage: "A tracking link has been emailed to you."
      };
    } catch {
      return {
        success: true as const,
        message: "Complaint registered successfully.",
        trackingId: complaint._id,
        emailSent: false,
        emailMessage:
          "The complaint was saved, but the tracking email could not be sent."
      };
    }
  } catch {
    return {
      success: false as const,
      message: "Unable to register the complaint right now. Please try again."
    };
  }
}

export async function updateComplaintAction(input: {
  complaintId: string;
  priority: complaintPriority;
  assignedTo: string;
}) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  if (session.role !== "admin") {
    return {
      success: false as const,
      message: "You are not allowed to perform this action."
    };
  }

  if (!mongoose.Types.ObjectId.isValid(input.complaintId)) {
    return { success: false as const, message: "Invalid complaint id." };
  }

  if (!Object.values(complaintPriority).includes(input.priority)) {
    return {
      success: false as const,
      message: "Please select a valid priority."
    };
  }

  if (input.assignedTo && !mongoose.Types.ObjectId.isValid(input.assignedTo)) {
    return {
      success: false as const,
      message: "Please select a valid team member."
    };
  }

  try {
    const existing = await findComplaintById(input.complaintId);

    if (!existing) {
      return { success: false as const, message: "Complaint not found." };
    }

    if (
      (existing.approvalStatus ?? complaintApprovalStatus.pending) !==
      complaintApprovalStatus.approved
    ) {
      return {
        success: false as const,
        message: "Approve this complaint before assigning a priority or team member."
      };
    }

    const complaint = await updateComplaintAssignment(input.complaintId, {
      priority: input.priority,
      assignedTo: input.assignedTo || null
    });

    if (!complaint) {
      return { success: false as const, message: "Complaint not found." };
    }

    revalidateComplaintViews();

    const assignmentChanged =
      (existing.assignedTo ?? "") !== (input.assignedTo || "");

    if (assignmentChanged && input.assignedTo) {
      try {
        const settings = await getAppSettings();

        if (settings.notifications.notifyOnAssigned) {
          const technician = await getSessionUserById(input.assignedTo);

          await sendComplaintUpdateEmail({
            to: complaint.email,
            name: complaint.name,
            complaintId: complaint._id,
            complaintType: complaint.complaintType,
            updateType: "assigned",
            priority: complaint.priority,
            technicianName: technician?.name,
            fromEmail: settings.notifications.complaintFromEmail
          });
        }
      } catch {
        // Assignment succeeded; email is best-effort.
      }
    }

    return {
      success: true as const,
      message: "Complaint updated successfully.",
      complaint
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to update the complaint."
    };
  }
}

export async function reviewComplaintAction(input: {
  complaintId: string;
  decision: complaintApprovalStatus.approved | complaintApprovalStatus.rejected;
  reason?: string;
}) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  if (session.role !== "admin") {
    return {
      success: false as const,
      message: "You are not allowed to perform this action."
    };
  }

  if (!mongoose.Types.ObjectId.isValid(input.complaintId)) {
    return { success: false as const, message: "Invalid complaint id." };
  }

  if (
    input.decision !== complaintApprovalStatus.approved &&
    input.decision !== complaintApprovalStatus.rejected
  ) {
    return { success: false as const, message: "Select a valid decision." };
  }

  try {
    const existing = await findComplaintById(input.complaintId);

    if (!existing) {
      return { success: false as const, message: "Complaint not found." };
    }

    if (
      (existing.approvalStatus ?? complaintApprovalStatus.pending) !==
      complaintApprovalStatus.pending
    ) {
      return {
        success: false as const,
        message: "This complaint has already been reviewed."
      };
    }

    const complaint = await updateComplaintApproval(input.complaintId, {
      approvalStatus: input.decision,
      reviewedBy: session.id,
      rejectionReason: input.reason
    });

    if (!complaint) {
      return { success: false as const, message: "Complaint not found." };
    }

    revalidateComplaintViews();

    const isApproved = input.decision === complaintApprovalStatus.approved;
    const settings = await getAppSettings();

    if (!settings.notifications.notifyOnApprovedRejected) {
      return {
        success: true as const,
        message: isApproved
          ? "Complaint approved. Email notification is disabled in settings."
          : "Complaint rejected. Email notification is disabled in settings.",
        complaint
      };
    }

    try {
      await sendComplaintDecisionEmail({
        to: complaint.email,
        name: complaint.name,
        complaintId: complaint._id,
        complaintType: complaint.complaintType,
        decision: isApproved ? "approved" : "rejected",
        reason: complaint.rejectionReason,
        fromEmail: settings.notifications.complaintFromEmail
      });

      return {
        success: true as const,
        message: isApproved
          ? "Complaint approved and the applicant has been emailed."
          : "Complaint rejected and the applicant has been emailed.",
        complaint
      };
    } catch {
      return {
        success: true as const,
        message: isApproved
          ? "Complaint approved, but the notification email could not be sent."
          : "Complaint rejected, but the notification email could not be sent.",
        complaint
      };
    }
  } catch {
    return {
      success: false as const,
      message: "Unable to review the complaint right now."
    };
  }
}

export async function updateComplaintStatusAction(input: {
  complaintId: string;
  complaintStatus: complaintStatus;
}) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  if (!mongoose.Types.ObjectId.isValid(input.complaintId)) {
    return { success: false as const, message: "Invalid complaint id." };
  }

  if (!Object.values(complaintStatus).includes(input.complaintStatus)) {
    return {
      success: false as const,
      message: "Please select a valid status."
    };
  }

  try {
    const owner = await findComplaintOwner(input.complaintId);

    if (!owner) {
      return { success: false as const, message: "Complaint not found." };
    }

    const isOwner = owner.assignedTo === session.id;

    if (session.role !== "admin" && !isOwner) {
      return {
        success: false as const,
        message: "You are not allowed to perform this action."
      };
    }

    if (input.complaintStatus === complaintStatus.closed) {
      if (session.role !== "admin") {
        return {
          success: false as const,
          message: "Only an administrator can close a complaint."
        };
      }

      if (owner.complaintStatus !== complaintStatus.resolved) {
        return {
          success: false as const,
          message: "A complaint can only be closed after it has been resolved."
        };
      }
    }

    const complaint = await updateComplaintStatus(
      input.complaintId,
      input.complaintStatus
    );

    if (!complaint) {
      return { success: false as const, message: "Complaint not found." };
    }

    revalidateComplaintViews();

    try {
      const settings = await getAppSettings();

      if (settings.notifications.notifyOnStatusChanged) {
        await sendComplaintUpdateEmail({
          to: complaint.email,
          name: complaint.name,
          complaintId: complaint._id,
          complaintType: complaint.complaintType,
          updateType: "status",
          complaintStatus: complaint.complaintStatus,
          fromEmail: settings.notifications.complaintFromEmail
        });
      }
    } catch {
      // Status update succeeded; email is best-effort.
    }

    return {
      success: true as const,
      message: "Complaint status updated.",
      complaint
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to update the complaint status."
    };
  }
}

export async function sendMessageAction(input: {
  complaintId: string;
  message: string;
}) {
  const session = await getSessionUser();

  if (!session) {
    return { success: false as const, message: "Please sign in to continue." };
  }

  if (!mongoose.Types.ObjectId.isValid(input.complaintId)) {
    return { success: false as const, message: "Invalid complaint id." };
  }

  if (typeof input.message !== "string" || !input.message.trim()) {
    return { success: false as const, message: "Message cannot be empty." };
  }

  try {
    const owner = await findComplaintOwner(input.complaintId);

    if (!owner) {
      return { success: false as const, message: "Complaint not found." };
    }

    const isOwner = owner.assignedTo === session.id;

    if (session.role !== "admin" && !isOwner) {
      return {
        success: false as const,
        message: "You are not allowed to perform this action."
      };
    }

    const conversation = await appendComplaintMessage(
      input.complaintId,
      input.message,
      session.role === "admin" ? SenderType.isAdmin : SenderType.isTechnician
    );

    revalidatePath(`/dashboard/view-complaint/${input.complaintId}`);

    return {
      success: true as const,
      message: "Message sent.",
      conversation
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to send the message."
    };
  }
}

export async function sendTrackingEmailAction(trackingId: string) {
  if (!trackingId || !mongoose.Types.ObjectId.isValid(trackingId)) {
    return { success: false as const, message: "Invalid tracking id." };
  }

  try {
    await ConnectDbAsync();

    const complaint = await Complaint.findById(trackingId).select("email");

    if (!complaint) {
      return { success: false as const, message: "Complaint not found." };
    }

    const settings = await getAppSettings().catch(() => null);

    await sendEmailAsync({
      userEmail: complaint.email,
      emailType: "Tracking",
      trackingId,
      fromEmail: settings?.notifications.complaintFromEmail
    });

    return {
      success: true as const,
      message: "Tracking email sent successfully."
    };
  } catch {
    return {
      success: false as const,
      message: "Unable to send the email right now."
    };
  }
}
