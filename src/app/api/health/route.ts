import { connection, NextResponse } from "next/server";
import { SITE_CONFIG } from "@/data/siteConfig";
import { getMailEnvConfig } from "@/lib/env";

export async function GET() {
  await connection();

  const mailEnv = getMailEnvConfig(SITE_CONFIG.officeAddress.contactEmail);
  const mailTransport =
    mailEnv.smtpUser && mailEnv.smtpPass
      ? "smtp"
      : mailEnv.resendApiKey
        ? "resend"
        : "unconfigured";

  return NextResponse.json(
    {
      ok: true,
      status: "healthy",
      service: "nitwaah-web",
      mailTransport,
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
