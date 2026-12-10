import { SenderType } from "@/enums/SenderType";
import { complaintApprovalStatus } from "@/enums/complaintApprovalStatus";
import { complaintPriority } from "@/enums/complaintPriority";
import { complaintStatus } from "@/enums/complaintStatus";
import { IComplaint, IMessages } from "@/interfaces/interfaces";
import type { AuthUser } from "@/lib/auth";
import ConnectDbAsync from "@/lib/DbConnection";
import Complaint from "@/models/complaint.model";
import Message from "@/models/messages.model";
import mongoose from "mongoose";

type LeanComplaint = {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  department: string;
  complaint: string;
  complaintType: string;
  assignedTo?: unknown;
  priority?: complaintPriority;
  complaintStatus?: complaintStatus;
  approvalStatus?: complaintApprovalStatus;
  reviewedBy?: unknown;
  reviewedAt?: Date | null;
  rejectionReason?: string;
  registrationTime?: Date;
  completionTime?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
};

type LeanMessage = {
  _id?: unknown;
  complaintId: unknown;
  complaintMessage?: Array<{
    message?: string;
    sender: SenderType;
    isRead?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
  }>;
  createdAt?: Date;
  updatedAt?: Date;
};

const publicFields =
  "name email phone designation department complaint complaintType priority complaintStatus approvalStatus assignedTo registrationTime updatedAt";

export function serializeComplaint(doc: LeanComplaint): IComplaint {
  return {
    _id: String(doc._id),
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    designation: doc.designation,
    department: doc.department,
    complaint: doc.complaint,
    complaintType: doc.complaintType,
    assignedTo: doc.assignedTo ? String(doc.assignedTo) : null,
    priority: doc.priority,
    complaintStatus: doc.complaintStatus,
    approvalStatus:
      doc.approvalStatus ?? complaintApprovalStatus.pending,
    reviewedBy: doc.reviewedBy ? String(doc.reviewedBy) : null,
    reviewedAt: doc.reviewedAt ? new Date(doc.reviewedAt).toISOString() : null,
    rejectionReason: doc.rejectionReason ?? "",
    registrationTime: new Date(
      doc.registrationTime ?? new Date()
    ).toISOString(),
    completionTime: doc.completionTime
      ? new Date(doc.completionTime).toISOString()
      : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null
  };
}

export function serializeConversation(doc: LeanMessage): IMessages {
  return {
    complaintId: String(doc.complaintId),
    complaintMessage: (doc.complaintMessage ?? []).map((item) => ({
      message: item.message ?? "",
      sender: item.sender,
      isRead: Boolean(item.isRead),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt
    })),
    createdAt: doc.createdAt ?? new Date(),
    updatedAt: doc.updatedAt ?? new Date()
  };
}

export async function listComplaints(authUser: AuthUser): Promise<IComplaint[]> {
  await ConnectDbAsync();

  const filter =
    authUser.role === "admin" ? {} : { assignedTo: authUser.id };

  const complaints = (await Complaint.find(filter)
    .sort({ createdAt: -1 })
    .lean()) as unknown as LeanComplaint[];

  return complaints.map(serializeComplaint);
}

export async function findComplaintById(
  complaintId: string
): Promise<IComplaint | null> {
  if (!mongoose.Types.ObjectId.isValid(complaintId)) return null;

  await ConnectDbAsync();

  const complaint = (await Complaint.findById(complaintId).lean()) as
    | LeanComplaint
    | null;

  return complaint ? serializeComplaint(complaint) : null;
}

export async function findPublicComplaint(
  trackingId: string
): Promise<IComplaint | null> {
  if (!mongoose.Types.ObjectId.isValid(trackingId)) return null;

  await ConnectDbAsync();

  const complaint = (await Complaint.findById(trackingId)
    .select(publicFields)
    .lean()) as LeanComplaint | null;

  return complaint ? serializeComplaint(complaint) : null;
}

export async function findComplaintOwner(complaintId: string) {
  if (!mongoose.Types.ObjectId.isValid(complaintId)) return null;

  await ConnectDbAsync();

  const complaint = await Complaint.findById(complaintId)
    .select("assignedTo complaintStatus")
    .lean<{
      _id: unknown;
      assignedTo?: unknown;
      complaintStatus?: complaintStatus;
    } | null>();

  if (!complaint) return null;

  return {
    _id: String(complaint._id),
    assignedTo: complaint.assignedTo ? String(complaint.assignedTo) : null,
    complaintStatus: complaint.complaintStatus
  };
}

export async function registerComplaint(input: {
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  department: string;
  complaintType: string;
  complaint: string;
}): Promise<IComplaint> {
  await ConnectDbAsync();

  const complaint = await Complaint.create(input);

  return serializeComplaint(complaint.toObject() as LeanComplaint);
}

export async function updateComplaintAssignment(
  complaintId: string,
  input: { priority: complaintPriority; assignedTo: string | null }
): Promise<IComplaint | null> {
  await ConnectDbAsync();

  const complaint = (await Complaint.findByIdAndUpdate(
    complaintId,
    { priority: input.priority, assignedTo: input.assignedTo || null },
    { new: true }
  ).lean()) as LeanComplaint | null;

  return complaint ? serializeComplaint(complaint) : null;
}

export async function updateComplaintApproval(
  complaintId: string,
  input: {
    approvalStatus: complaintApprovalStatus.approved | complaintApprovalStatus.rejected;
    reviewedBy: string;
    rejectionReason?: string;
  }
): Promise<IComplaint | null> {
  await ConnectDbAsync();

  const isRejected = input.approvalStatus === complaintApprovalStatus.rejected;

  const complaint = (await Complaint.findByIdAndUpdate(
    complaintId,
    {
      approvalStatus: input.approvalStatus,
      reviewedBy: input.reviewedBy,
      reviewedAt: new Date(),
      rejectionReason: isRejected ? input.rejectionReason?.trim() ?? "" : "",
      ...(isRejected
        ? {
            complaintStatus: complaintStatus.closed,
            completionTime: new Date()
          }
        : {})
    },
    { new: true }
  ).lean()) as LeanComplaint | null;

  return complaint ? serializeComplaint(complaint) : null;
}

export async function updateComplaintStatus(
  complaintId: string,
  nextStatus: complaintStatus
): Promise<IComplaint | null> {
  await ConnectDbAsync();

  const complaint = await Complaint.findById(complaintId);

  if (!complaint) return null;

  complaint.complaintStatus = nextStatus;
  complaint.completionTime =
    nextStatus === complaintStatus.resolved ||
    nextStatus === complaintStatus.closed
      ? new Date()
      : null;

  await complaint.save();

  return serializeComplaint(complaint.toObject() as LeanComplaint);
}

export async function getConversation(
  complaintId: string
): Promise<IMessages | null> {
  if (!mongoose.Types.ObjectId.isValid(complaintId)) return null;

  await ConnectDbAsync();

  const conversation = (await Message.findOne({
    complaintId
  }).lean()) as LeanMessage | null;

  return conversation ? serializeConversation(conversation) : null;
}

export async function getConversationsFor(
  complaintIds: string[]
): Promise<Record<string, IMessages>> {
  if (complaintIds.length === 0) return {};

  await ConnectDbAsync();

  const conversations = (await Message.find({
    complaintId: { $in: complaintIds }
  }).lean()) as unknown as LeanMessage[];

  return conversations.reduce<Record<string, IMessages>>((lookup, item) => {
    const serialized = serializeConversation(item);
    lookup[serialized.complaintId] = serialized;
    return lookup;
  }, {});
}

export async function appendComplaintMessage(
  complaintId: string,
  message: string,
  sender: SenderType
): Promise<IMessages> {
  await ConnectDbAsync();

  const conversation =
    (await Message.findOne({ complaintId })) ??
    (await Message.create({ complaintId, complaintMessage: [] }));

  conversation.complaintMessage.push({
    message: message.trim(),
    sender,
    isRead: false
  });

  await conversation.save();

  return serializeConversation(conversation.toObject() as LeanMessage);
}
