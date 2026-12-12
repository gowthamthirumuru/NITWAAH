import { NextResponse } from "next/server";
import { deliverMembershipApplication } from "@/lib/mailer/membershipMailer";
import { parseMembershipPayload } from "@/lib/validation/membership";

const MAX_BODY_BYTES = 16_384;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { ok: false, error: "Content-Type must be application/json." },
      { status: 415, headers: NO_STORE_HEADERS }
    );
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to read request body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Registration payload exceeds maximum allowed size." },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = parseMembershipPayload(body);
  if (!parsed.data) {
    return NextResponse.json(
      { ok: false, error: parsed.error },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const outcome = await deliverMembershipApplication(parsed.data);
  if (!outcome.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: outcome.error,
        mailtoHref: outcome.mailtoHref,
      },
      { status: 502, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      ...outcome.result,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
