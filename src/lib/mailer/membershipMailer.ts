import nodemailer from "nodemailer";
import { SITE_CONFIG } from "@/data/siteConfig";
import { getMailEnvConfig } from "@/lib/env";
import { type MembershipPayload, type MembershipSubmissionResult } from "@/types/alumni";

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildMembershipEmailContent(data: MembershipPayload) {
  const subject = `[NITWAAH New Member] ${data.fullName} (${data.batchYear} ${data.branch})`;

  const summaryLines = [
    "NEW NITWAAH HYDERABAD CHAPTER MEMBER REGISTRATION",
    "--------------------------------------------------",
    `Full Name:          ${data.fullName}`,
    `Email Address:      ${data.email}`,
    `Phone / WhatsApp:   ${data.phone}`,
    `Batch & Branch:     ${data.batchYear} · ${data.branch} (${data.degree})`,
    `Institute Roll No.: ${data.rollNumber || "Not provided"}`,
    `Current Role:       ${data.headlineRole}`,
    `Industry Track:     ${data.industry}`,
    `Hyderabad Zone:     ${data.hyderabadZone}`,
    `LinkedIn Profile:   ${data.linkedInUrl || "Not provided"}`,
  ];

  const plainText = summaryLines.join("\n");

  const rows: Array<[string, string]> = [
    ["Full Name", data.fullName],
    ["Email Address", data.email],
    ["Phone / WhatsApp", data.phone],
    ["Batch & Branch", `${data.batchYear} · ${data.branch}`],
    ["Program / Degree", data.degree],
    ["Institute Roll No.", data.rollNumber || "—"],
    ["Current Role & Org", data.headlineRole],
    ["Industry Track", data.industry],
    ["Hyderabad Zone", data.hyderabadZone],
    ["LinkedIn", data.linkedInUrl || "—"],
  ];

  const htmlRows = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:12px;font-weight:600;text-transform:uppercase;width:190px;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#08152b;font-size:14px;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f3f8fd;padding:28px;">
      <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #dbeafe;overflow:hidden;">
        <div style="background:#08152b;color:#ffffff;padding:22px 26px;">
          <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#93c5fd;">NITWAAH · Hyderabad Chapter</div>
          <h1 style="margin:6px 0 0;font-size:22px;font-weight:600;">New Member Registration</h1>
        </div>
        <div style="padding:20px 26px;">
          <table style="width:100%;border-collapse:collapse;">${htmlRows}</table>
        </div>
      </div>
    </div>
  `;

  return { subject, plainText, html };
}

export function buildMailtoHref(recipientEmail: string, subject: string, plainText: string): string {
  return `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(plainText)}`;
}

export type MailDeliveryOutcome =
  | { ok: true; result: MembershipSubmissionResult }
  | { ok: false; error: string; mailtoHref: string };

/**
 * Delivers a validated membership application via configured SMTP or Resend transport,
 * returning an honest `unconfigured` fallback with a prefilled `mailto:` link if neither
 * credential set is provisioned in the deployment environment.
 */
export async function deliverMembershipApplication(
  data: MembershipPayload
): Promise<MailDeliveryOutcome> {
  const envConfig = getMailEnvConfig(SITE_CONFIG.officeAddress.contactEmail);
  const { subject, plainText, html } = buildMembershipEmailContent(data);
  const mailtoHref = buildMailtoHref(envConfig.recipientEmail, subject, plainText);

  if (envConfig.smtpUser && envConfig.smtpPass) {
    const transporter = nodemailer.createTransport({
      host: envConfig.smtpHost,
      port: envConfig.smtpPort,
      secure: envConfig.smtpPort === 465,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      auth: {
        user: envConfig.smtpUser,
        pass: envConfig.smtpPass,
      },
    });

    const senderAddress = envConfig.smtpFromEmail || envConfig.smtpUser;

    try {
      await transporter.sendMail({
        from: `"NITWAAH Membership" <${senderAddress}>`,
        to: envConfig.recipientEmail,
        replyTo: data.email,
        subject,
        text: plainText,
        html,
      });

      return {
        ok: true,
        result: {
          deliveryMode: "smtp",
          recipientEmail: envConfig.recipientEmail,
          summaryText: plainText,
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to deliver email via SMTP.";
      return {
        ok: false,
        error: `Mail server rejected delivery (${msg}).`,
        mailtoHref,
      };
    }
  }

  if (envConfig.resendApiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(10_000),
        headers: {
          Authorization: `Bearer ${envConfig.resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: envConfig.resendFromEmail,
          to: [envConfig.recipientEmail],
          reply_to: data.email,
          subject,
          text: plainText,
          html,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        return {
          ok: false,
          error: `Resend API error (${res.status}): ${text}`,
          mailtoHref,
        };
      }

      return {
        ok: true,
        result: {
          deliveryMode: "resend",
          recipientEmail: envConfig.recipientEmail,
          summaryText: plainText,
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Resend delivery failed.";
      return {
        ok: false,
        error: msg,
        mailtoHref,
      };
    }
  }

  return {
    ok: true,
    result: {
      deliveryMode: "unconfigured",
      recipientEmail: envConfig.recipientEmail,
      mailtoHref,
      summaryText: plainText,
    },
  };
}
