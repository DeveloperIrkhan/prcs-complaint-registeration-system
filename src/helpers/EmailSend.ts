import nodemailer from "nodemailer";

interface SendEmailOptions {
  body?: string;
  emailType?: string;
  userEmail: string;
  trackingId: string;
  fromEmail?: string;
}

interface PasswordResetEmailOptions {
  to: string;
  name: string;
  temporaryPassword: string;
}

interface ComplaintDecisionEmailOptions {
  to: string;
  name: string;
  complaintId: string;
  complaintType: string;
  decision: "approved" | "rejected";
  reason?: string;
  fromEmail?: string;
}

interface ComplaintUpdateEmailOptions {
  to: string;
  name: string;
  complaintId: string;
  complaintType: string;
  updateType: "assigned" | "status";
  complaintStatus?: string;
  priority?: string;
  technicianName?: string;
  fromEmail?: string;
}

function createTransporter(kind: "default" | "complaint" = "default") {
  const complaintUser = process.env.COMPLAINT_EMAIL_USER?.trim();
  const useComplaintAccount = kind === "complaint" && Boolean(complaintUser);

  const host = process.env.SMTP_HOST?.trim() || "email.ihra.gov.pk";
  const port = Number(process.env.SMTP_PORT?.trim() || "587");
  const secure =
    process.env.SMTP_SECURE?.trim().toLowerCase() === "true" || port === 465;
  const rejectUnauthorized =
    process.env.SMTP_TLS_REJECT_UNAUTHORIZED?.trim().toLowerCase() !== "false";

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: (useComplaintAccount ? complaintUser : process.env.EMAIL_USER)?.trim(),
      pass:
        ((useComplaintAccount
          ? process.env.COMPLAINT_EMAIL_PASS?.trim()
          : undefined) || process.env.PASS_USER)?.trim()
    },
    tls: {
      rejectUnauthorized
    }
  });
}

function getAppUrl() {
  return (process.env.NEXT_APP_URL ?? "http://localhost:4000").replace(/\/+$/, "");
}

function getDefaultSenderAddress() {
  return process.env.EMAIL_USER?.trim() || "mongo.db@ihra.gov.pk";
}

function getComplaintSenderAddress(fromEmail?: string) {
  return (
    fromEmail?.trim() ||
    process.env.COMPLAINT_EMAIL_FROM?.trim() ||
    process.env.COMPLAINT_EMAIL_USER?.trim() ||
    getDefaultSenderAddress()
  );
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendEmailAsync({
  body,
  emailType,
  userEmail,
  trackingId,
  fromEmail
}: SendEmailOptions) {
  const appUrl = getAppUrl();
  const subject =
    emailType === "Tracking" ? "IHRA Complaint Tracking" : "IHRA Support Team";

  const html =
    body ??
    `<p>Dear applicant,</p>
     <p>Use the link below to follow the progress of your complaint.</p>
     <p><a href="${appUrl}/complaint-tracking/${trackingId}">Track your complaint</a></p>
     <p>Islamabad Healthcare Regulatory Authority</p>`;

  await createTransporter().sendMail({
    from: `"IHRA Support" <${getComplaintSenderAddress(fromEmail)}>`,
    to: userEmail,
    subject,
    html
  });
}

export async function sendPasswordResetEmail({
  to,
  name,
  temporaryPassword
}: PasswordResetEmailOptions) {
  const loginUrl = `${getAppUrl()}/auth`;
  const safeName = escapeHtml(name);

  const html = `
    <div style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
        <div style="background:#166534;padding:28px 32px;">
          <p style="margin:0;color:#ffffff;font-size:20px;font-weight:700;">IHRA IT Support Management System</p>
          <p style="margin:6px 0 0;color:#bbf7d0;font-size:13px;">Islamabad Healthcare Regulatory Authority</p>
        </div>

        <div style="padding:32px;">
          <p style="margin:0 0 16px;font-size:15px;">Dear ${safeName},</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
            Your password has been reset by an administrator. Use the temporary password below to sign in to your account.
          </p>

          <div style="margin:24px 0;padding:18px 20px;background:#f0fdf4;border:1px dashed #166534;border-radius:12px;text-align:center;">
            <p style="margin:0 0 8px;color:#166534;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Temporary password</p>
            <p style="margin:0;font-size:24px;font-weight:700;letter-spacing:0.08em;color:#111827;">${escapeHtml(temporaryPassword)}</p>
          </div>

          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;">
            For security, you will be asked to choose a new password immediately after signing in.
          </p>

          <a href="${loginUrl}" style="display:inline-block;background:#166534;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 22px;border-radius:10px;">
            Sign in to the portal
          </a>

          <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6b7280;">
            If you did not expect this change, contact the IHRA administrator immediately.
          </p>
        </div>

        <div style="padding:18px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;color:#6b7280;font-size:12px;">
          This is an automated message from the IHRA IT Support Management System. Please do not reply to this email.
        </div>
      </div>
    </div>
  `;

  await createTransporter().sendMail({
    from: `"IHRA Support" <${getDefaultSenderAddress()}>`,
    to,
    subject: "Your IHRA IT Support Management System password has been reset",
    html
  });
}

export async function sendEmployeeWelcomeEmail({
  to,
  name,
  temporaryPassword
}: PasswordResetEmailOptions) {
  const loginUrl = `${getAppUrl()}/auth`;
  const safeName = escapeHtml(name);

  const html = `
    <div style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
        <div style="background:#166534;padding:28px 32px;">
          <p style="margin:0;color:#ffffff;font-size:20px;font-weight:700;">IHRA IT Support Management System</p>
          <p style="margin:6px 0 0;color:#bbf7d0;font-size:13px;">Islamabad Healthcare Regulatory Authority</p>
        </div>

        <div style="padding:32px;">
          <p style="margin:0 0 16px;font-size:15px;">Dear ${safeName},</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
            An account has been created for you on the IHRA IT Support Management System. Use the temporary password below for your first sign-in.
          </p>

          <div style="margin:24px 0;padding:18px 20px;background:#f0fdf4;border:1px dashed #166534;border-radius:12px;text-align:center;">
            <p style="margin:0 0 8px;color:#166534;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Temporary password</p>
            <p style="margin:0;font-size:24px;font-weight:700;letter-spacing:0.08em;color:#111827;">${escapeHtml(temporaryPassword)}</p>
          </div>

          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;">
            You will be asked to choose a new password immediately after signing in.
          </p>

          <a href="${loginUrl}" style="display:inline-block;background:#166534;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 22px;border-radius:10px;">
            Sign in to the portal
          </a>

          <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6b7280;">
            If you were not expecting this account, contact the IHRA administrator.
          </p>
        </div>

        <div style="padding:18px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;color:#6b7280;font-size:12px;">
          This is an automated message from the IHRA IT Support Management System. Please do not reply to this email.
        </div>
      </div>
    </div>
  `;

  await createTransporter().sendMail({
    from: `"IHRA Support" <${getDefaultSenderAddress()}>`,
    to,
    subject: "Your IHRA IT Support Management System account",
    html
  });
}

export async function sendComplaintDecisionEmail({
  to,
  name,
  complaintId,
  complaintType,
  decision,
  reason,
  fromEmail
}: ComplaintDecisionEmailOptions) {
  const trackingUrl = `${getAppUrl()}/complaint-tracking/${complaintId}`;
  const safeName = escapeHtml(name);
  const safeComplaintId = escapeHtml(complaintId);
  const safeComplaintType = escapeHtml(complaintType);
  const safeReason = reason?.trim() ? escapeHtml(reason.trim()) : "";
  const isApproved = decision === "approved";

  const html = `
    <div style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
        <div style="background:${isApproved ? "#166534" : "#991b1b"};padding:28px 32px;">
          <p style="margin:0;color:#ffffff;font-size:20px;font-weight:700;">IHRA IT Support Management System</p>
          <p style="margin:6px 0 0;color:${isApproved ? "#bbf7d0" : "#fecaca"};font-size:13px;">Islamabad Healthcare Regulatory Authority</p>
        </div>

        <div style="padding:32px;">
          <p style="margin:0 0 16px;font-size:15px;">Dear ${safeName},</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
            ${
              isApproved
                ? "Your complaint has been <strong>approved</strong> and will be assigned to the relevant team for action."
                : "Your complaint has been <strong>rejected</strong> by the administrator."
            }
          </p>

          <div style="margin:24px 0;padding:18px 20px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;">
            <p style="margin:0 0 8px;font-size:13px;color:#6b7280;">Complaint ID</p>
            <p style="margin:0 0 12px;font-size:14px;font-weight:600;word-break:break-all;">${safeComplaintId}</p>
            <p style="margin:0 0 8px;font-size:13px;color:#6b7280;">Complaint type</p>
            <p style="margin:0;font-size:14px;font-weight:600;">${safeComplaintType}</p>
          </div>

          ${
            !isApproved && safeReason
              ? `<div style="margin:0 0 24px;padding:16px 20px;background:#fef2f2;border-left:4px solid #991b1b;border-radius:8px;">
                   <p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#991b1b;">Reason</p>
                   <p style="margin:0;font-size:14px;line-height:1.6;color:#374151;">${safeReason}</p>
                 </div>`
              : ""
          }

          <a href="${trackingUrl}" style="display:inline-block;background:${isApproved ? "#166534" : "#991b1b"};color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 22px;border-radius:10px;">
            Track your complaint
          </a>

          <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6b7280;">
            If you have questions about this decision, contact the IHRA administrator.
          </p>
        </div>

        <div style="padding:18px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;color:#6b7280;font-size:12px;">
          This is an automated message from the IHRA IT Support Management System. Please do not reply to this email.
        </div>
      </div>
    </div>
  `;

  await createTransporter("complaint").sendMail({
    from: `"IHRA IT Support Management System" <${getComplaintSenderAddress(fromEmail)}>`,
    to,
    subject: isApproved
      ? "Your IHRA complaint has been approved"
      : "Your IHRA complaint has been rejected",
    html
  });
}

export async function sendComplaintUpdateEmail({
  to,
  name,
  complaintId,
  complaintType,
  updateType,
  complaintStatus,
  priority,
  technicianName,
  fromEmail
}: ComplaintUpdateEmailOptions) {
  const trackingUrl = `${getAppUrl()}/complaint-tracking/${complaintId}`;
  const safeName = escapeHtml(name);
  const safeComplaintId = escapeHtml(complaintId);
  const safeComplaintType = escapeHtml(complaintType);
  const safeTechnician = technicianName ? escapeHtml(technicianName) : "";
  const safeStatus = complaintStatus ? escapeHtml(complaintStatus.replace("_", " ")) : "";
  const safePriority = priority ? escapeHtml(priority) : "";
  const isAssigned = updateType === "assigned";

  const detailRows = isAssigned
    ? `
      ${safeTechnician ? `<p style="margin:0 0 8px;font-size:13px;color:#6b7280;">Assigned support staff</p><p style="margin:0 0 12px;font-size:14px;font-weight:600;">${safeTechnician}</p>` : ""}
      ${safePriority ? `<p style="margin:0 0 8px;font-size:13px;color:#6b7280;">Priority</p><p style="margin:0;font-size:14px;font-weight:600;text-transform:capitalize;">${safePriority}</p>` : ""}
    `
    : `
      <p style="margin:0 0 8px;font-size:13px;color:#6b7280;">New status</p>
      <p style="margin:0;font-size:14px;font-weight:600;text-transform:capitalize;">${safeStatus}</p>
    `;

  const html = `
    <div style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
        <div style="background:#166534;padding:28px 32px;">
          <p style="margin:0;color:#ffffff;font-size:20px;font-weight:700;">IHRA IT Support Management System</p>
          <p style="margin:6px 0 0;color:#bbf7d0;font-size:13px;">Islamabad Healthcare Regulatory Authority</p>
        </div>

        <div style="padding:32px;">
          <p style="margin:0 0 16px;font-size:15px;">Dear ${safeName},</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
            ${
              isAssigned
                ? "Your complaint has been assigned for action."
                : "The status of your complaint has been updated."
            }
          </p>

          <div style="margin:24px 0;padding:18px 20px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;">
            <p style="margin:0 0 8px;font-size:13px;color:#6b7280;">Complaint ID</p>
            <p style="margin:0 0 12px;font-size:14px;font-weight:600;word-break:break-all;">${safeComplaintId}</p>
            <p style="margin:0 0 8px;font-size:13px;color:#6b7280;">Complaint type</p>
            <p style="margin:0 0 12px;font-size:14px;font-weight:600;">${safeComplaintType}</p>
            ${detailRows}
          </div>

          <a href="${trackingUrl}" style="display:inline-block;background:#166534;color:#ffffff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 22px;border-radius:10px;">
            Track your complaint
          </a>
        </div>

        <div style="padding:18px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;color:#6b7280;font-size:12px;">
          This is an automated message from the IHRA IT Support Management System. Please do not reply to this email.
        </div>
      </div>
    </div>
  `;

  await createTransporter("complaint").sendMail({
    from: `"IHRA IT Support Management System" <${getComplaintSenderAddress(fromEmail)}>`,
    to,
    subject: isAssigned
      ? "Your IHRA complaint has been assigned"
      : "Your IHRA complaint status has been updated",
    html
  });
}
