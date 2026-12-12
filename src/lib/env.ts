const DEFAULT_CANONICAL_URL = "https://www.nitwaah.in";

function normalizeOrigin(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;

  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(withProtocol);
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Resolves the canonical public origin for metadata, sitemaps, and robots.txt.
 * Prioritizes explicit `NEXT_PUBLIC_SITE_URL`, then Vercel production/preview hostnames,
 * falling back to `https://www.nitwaah.in`.
 */
export function getSiteUrl(env: Record<string, string | undefined> = process.env): string {
  const explicit = normalizeOrigin(env.NEXT_PUBLIC_SITE_URL ?? env.SITE_URL);
  if (explicit) return explicit;

  if (env.VERCEL_ENV === "production") {
    const prodUrl = normalizeOrigin(env.VERCEL_PROJECT_PRODUCTION_URL);
    if (prodUrl) return prodUrl;
  }

  const previewUrl = normalizeOrigin(env.VERCEL_URL);
  if (previewUrl) return previewUrl;

  return DEFAULT_CANONICAL_URL;
}

export interface MailEnvConfig {
  recipientEmail: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser?: string;
  smtpPass?: string;
  smtpFromEmail?: string;
  resendApiKey?: string;
  resendFromEmail: string;
}

/**
 * Reads server-only mail transport environment variables safely without exposing secrets.
 */
export function getMailEnvConfig(
  fallbackRecipient: string,
  env: Record<string, string | undefined> = process.env
): MailEnvConfig {
  const parsedPort = Number.parseInt(env.SMTP_PORT?.trim() || "465", 10);
  const smtpPort = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 465;

  return {
    recipientEmail: env.NITWAAH_RECIPIENT_EMAIL?.trim() || fallbackRecipient,
    smtpHost: env.SMTP_HOST?.trim() || "smtp.gmail.com",
    smtpPort,
    smtpUser: env.SMTP_USER?.trim() || undefined,
    smtpPass: env.SMTP_PASS?.trim() || undefined,
    smtpFromEmail: env.SMTP_FROM_EMAIL?.trim() || undefined,
    resendApiKey: env.RESEND_API_KEY?.trim() || undefined,
    resendFromEmail:
      env.RESEND_FROM_EMAIL?.trim() || "NITWAAH Secretariat <onboarding@resend.dev>",
  };
}
