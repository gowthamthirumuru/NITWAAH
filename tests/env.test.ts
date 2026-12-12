import assert from "node:assert/strict";
import test from "node:test";
import { getMailEnvConfig, getSiteUrl } from "@/lib/env";

test("getSiteUrl prioritizes explicit NEXT_PUBLIC_SITE_URL, then Vercel production/preview", () => {
  assert.equal(
    getSiteUrl({
      NEXT_PUBLIC_SITE_URL: "https://staging.nitwaah.in/path",
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "www.nitwaah.in",
    }),
    "https://staging.nitwaah.in"
  );

  assert.equal(
    getSiteUrl({
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "www.nitwaah.in",
      VERCEL_URL: "nitwaah-git-main.vercel.app",
    }),
    "https://www.nitwaah.in"
  );

  assert.equal(
    getSiteUrl({
      VERCEL_ENV: "preview",
      VERCEL_URL: "nitwaah-preview.vercel.app",
    }),
    "https://nitwaah-preview.vercel.app"
  );

  assert.equal(getSiteUrl({}), "https://www.nitwaah.in");
});

test("getMailEnvConfig validates SMTP port and falls back safely", () => {
  const fallback = getMailEnvConfig("chapter@nitwaah.example", {
    SMTP_PORT: "invalid",
  });
  assert.equal(fallback.smtpPort, 465);
  assert.equal(fallback.recipientEmail, "chapter@nitwaah.example");

  const configured = getMailEnvConfig("chapter@nitwaah.example", {
    NITWAAH_RECIPIENT_EMAIL: "desk@nitwaah.in",
    SMTP_PORT: "587",
    SMTP_HOST: "smtp.example.org",
  });
  assert.equal(configured.smtpPort, 587);
  assert.equal(configured.smtpHost, "smtp.example.org");
  assert.equal(configured.recipientEmail, "desk@nitwaah.in");
});
