import nodemailer from "nodemailer";

interface SendEmailOptions {
  body?: string;
  emailType?: string;
  userEmail: string;
  trackingId: string;
}

interface PasswordResetEmailOptions {
  to: string;
  name: string;
  temporaryPassword: string;
}

function createTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.PASS_USER
    }
  });
}

function getAppUrl() {
  return (process.env.NEXT_APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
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
  trackingId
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
    from: `"IHRA Support" <${process.env.EMAIL_USER}>`,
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
          <p style="margin:0;color:#ffffff;font-size:20px;font-weight:700;">IHRA Complaint Portal</p>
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
          This is an automated message from the IHRA Complaint Portal. Please do not reply to this email.
        </div>
      </div>
    </div>
  `;

  await createTransporter().sendMail({
    from: `"IHRA Support" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Your IHRA Complaint Portal password has been reset",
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
          <p style="margin:0;color:#ffffff;font-size:20px;font-weight:700;">IHRA Complaint Portal</p>
          <p style="margin:6px 0 0;color:#bbf7d0;font-size:13px;">Islamabad Healthcare Regulatory Authority</p>
        </div>

        <div style="padding:32px;">
          <p style="margin:0 0 16px;font-size:15px;">Dear ${safeName},</p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
            An account has been created for you on the IHRA Complaint Portal. Use the temporary password below for your first sign-in.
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
          This is an automated message from the IHRA Complaint Portal. Please do not reply to this email.
        </div>
      </div>
    </div>
  `;

  await createTransporter().sendMail({
    from: `"IHRA Support" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Your IHRA Complaint Portal account",
    html
  });
}
