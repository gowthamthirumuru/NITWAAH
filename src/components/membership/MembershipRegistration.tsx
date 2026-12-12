"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, CheckCircle2, Copy, Mail } from "lucide-react";
import {
  BATCH_YEAR_RANGE,
  DEGREE_PROGRAMS,
  ENGINEERING_BRANCHES,
  HYDERABAD_ZONES,
  MEMBERSHIP_INDUSTRIES,
  type EngineeringBranch,
} from "@/lib/constants/chapter";
import { type MembershipSubmissionResult } from "@/types/alumni";

function MembershipFormInner() {
  const searchParams = useSearchParams();
  const initialYear = Number(searchParams.get("year")) || BATCH_YEAR_RANGE.defaultYear;
  const paramBranch = searchParams.get("branch") as EngineeringBranch | null;
  const initialBranch =
    paramBranch && ENGINEERING_BRANCHES.includes(paramBranch) ? paramBranch : "CSE";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [batchYear, setBatchYear] = useState(
    Math.max(BATCH_YEAR_RANGE.min, Math.min(BATCH_YEAR_RANGE.max, initialYear))
  );
  const [branch, setBranch] = useState<EngineeringBranch>(initialBranch);
  const [degree, setDegree] = useState<string>(DEGREE_PROGRAMS[0]);
  const [rollNumber, setRollNumber] = useState("");
  const [headlineRole, setHeadlineRole] = useState("");
  const [industry, setIndustry] = useState<string>(MEMBERSHIP_INDUSTRIES[0]);
  const [hyderabadZone, setHyderabadZone] = useState<string>(HYDERABAD_ZONES[0]);
  const [linkedInUrl, setLinkedInUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<MembershipSubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setCopied(false);

    try {
      const res = await fetch("/api/membership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          batchYear,
          branch,
          degree,
          rollNumber,
          headlineRole,
          industry,
          hyderabadZone,
          linkedInUrl,
        }),
      });

      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        setErrorMsg(payload.error || "Unable to submit registration right now.");
      } else {
        setResult({
          deliveryMode: payload.deliveryMode,
          recipientEmail: payload.recipientEmail,
          mailtoHref: payload.mailtoHref,
          summaryText: payload.summaryText,
        });
      }
    } catch {
      setErrorMsg("Network error while sending registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setResult(null);
    setErrorMsg(null);
    setCopied(false);
    setFullName("");
    setEmail("");
    setPhone("");
    setRollNumber("");
    setHeadlineRole("");
    setLinkedInUrl("");
  };

  return (
    <div className="nit-wrap">
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#2563A8]/12 bg-[#F7FBFF] p-6 shadow-[0_14px_38px_-16px_rgba(37,99,168,0.14)] sm:p-10">
        {result ? (
          <div data-membership-result className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#2563A8]/20 bg-white px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2563A8]">
              <CheckCircle2 className="h-4 w-4 text-[#D96B27]" aria-hidden="true" />
              <span>
                {result.deliveryMode === "unconfigured"
                  ? "Application Prepared · Connect Inbox Credentials"
                  : "Registration Sent to Chapter Mail"}
              </span>
            </div>

            <h2 className="font-serif text-3xl text-[#08152B] sm:text-4xl">
              {result.deliveryMode === "unconfigured"
                ? `Thank you, ${fullName}. Ready to send via mail.`
                : `Welcome to NITWAAH, ${fullName}.`}
            </h2>

            {result.deliveryMode === "unconfigured" ? (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-[#42556E]">
                  Your membership details have been validated cleanly. Because automated SMTP/Resend
                  credentials for your chapter inbox (<code>{result.recipientEmail}</code>) are not
                  yet added in environment variables, you can forward this completed record right
                  now with one click or copy it below.
                </p>

                <div className="flex flex-wrap gap-3">
                  {result.mailtoHref && (
                    <a
                      href={result.mailtoHref}
                      data-membership-mailto
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#08152B] px-6 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#13294B]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Open in Email App</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard?.writeText(result.summaryText);
                      setCopied(true);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-[#2563A8]/20 bg-white px-5 text-xs font-semibold uppercase tracking-[0.1em] text-[#1D4F91] transition-colors hover:border-[#2563A8]"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copied ? "Copied Details" : "Copy Details"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[#42556E]">
                Your registration details have been emailed directly to{" "}
                <strong className="font-medium text-[#08152B]">{result.recipientEmail}</strong>. Our
                secretariat team will review your cohort details and add you to the Hyderabad
                Chapter member group.
              </p>
            )}

            <pre className="max-h-64 overflow-x-auto rounded-2xl border border-[#2563A8]/12 bg-white p-4 font-mono text-xs leading-relaxed text-[#334155]">
              {result.summaryText}
            </pre>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-[#2563A8]/20 bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#2563A8] transition-colors hover:bg-[#2563A8] hover:text-white"
            >
              Submit Another Member
            </button>
          </div>
        ) : (
          <form data-membership-form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <h2 className="border-b border-[#2563A8]/10 pb-2 font-serif text-2xl text-[#08152B]">
                Personal &amp; Contact Details
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="mem-name" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Full Name *
                  </label>
                  <input
                    id="mem-name"
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-4 text-sm text-[#08152B] placeholder:text-[#64748B] focus:border-[#2563A8] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="mem-email" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Email Address *
                  </label>
                  <input
                    id="mem-email"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-4 text-sm text-[#08152B] placeholder:text-[#64748B] focus:border-[#2563A8] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="mem-phone" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="mem-phone"
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-4 text-sm text-[#08152B] placeholder:text-[#64748B] focus:border-[#2563A8] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="border-b border-[#2563A8]/10 pb-2 font-serif text-2xl text-[#08152B]">
                RECW / NIT Warangal Batch
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="mem-year" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Graduating Batch Year *
                  </label>
                  <input
                    id="mem-year"
                    required
                    type="number"
                    min={BATCH_YEAR_RANGE.min}
                    max={BATCH_YEAR_RANGE.max}
                    value={batchYear}
                    onChange={(e) =>
                      setBatchYear(
                        Math.max(
                          BATCH_YEAR_RANGE.min,
                          Math.min(
                            BATCH_YEAR_RANGE.max,
                            Number(e.target.value) || BATCH_YEAR_RANGE.defaultYear
                          )
                        )
                      )
                    }
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-4 font-mono text-sm text-[#08152B] focus:border-[#2563A8] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="mem-branch" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Branch / Department *
                  </label>
                  <select
                    id="mem-branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value as EngineeringBranch)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-3.5 font-mono text-sm leading-[42px] text-[#08152B] focus:border-[#2563A8] focus:outline-none"
                  >
                    {ENGINEERING_BRANCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="mem-degree" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Degree / Program *
                  </label>
                  <select
                    id="mem-degree"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-3.5 text-sm leading-[42px] text-[#08152B] focus:border-[#2563A8] focus:outline-none"
                  >
                    {DEGREE_PROGRAMS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="mem-roll" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Roll Number (Optional)
                  </label>
                  <input
                    id="mem-roll"
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="For alumni verification"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-4 font-mono text-sm text-[#08152B] placeholder:text-[#64748B] focus:border-[#2563A8] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="border-b border-[#2563A8]/10 pb-2 font-serif text-2xl text-[#08152B]">
                Work &amp; Hyderabad Location
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="mem-role" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Current Role &amp; Organization *
                  </label>
                  <input
                    id="mem-role"
                    required
                    type="text"
                    value={headlineRole}
                    onChange={(e) => setHeadlineRole(e.target.value)}
                    placeholder="e.g. Principal Engineer · Qualcomm India"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-4 text-sm text-[#08152B] placeholder:text-[#64748B] focus:border-[#2563A8] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="mem-industry" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Industry Track *
                  </label>
                  <select
                    id="mem-industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-3.5 text-sm leading-[42px] text-[#08152B] focus:border-[#2563A8] focus:outline-none"
                  >
                    {MEMBERSHIP_INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="mem-zone" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    Hyderabad Area *
                  </label>
                  <select
                    id="mem-zone"
                    value={hyderabadZone}
                    onChange={(e) => setHyderabadZone(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-3.5 text-sm leading-[42px] text-[#08152B] focus:border-[#2563A8] focus:outline-none"
                  >
                    {HYDERABAD_ZONES.map((zone) => (
                      <option key={zone} value={zone}>
                        {zone}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="mem-linkedin" className="block font-mono text-[11px] uppercase text-[#5B6D87]">
                    LinkedIn Profile URL (Optional)
                  </label>
                  <input
                    id="mem-linkedin"
                    type="url"
                    value={linkedInUrl}
                    onChange={(e) => setLinkedInUrl(e.target.value)}
                    placeholder="https://www.linkedin.com/in/your-profile"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#2563A8]/16 bg-white px-4 text-sm text-[#08152B] placeholder:text-[#64748B] focus:border-[#2563A8] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col items-start justify-between gap-4 border-t border-[#2563A8]/10 pt-6 sm:flex-row sm:items-center">
              <p className="text-xs text-[#5B6D87]">
                Submitted details go directly to the NITWAAH Chapter secretariat inbox.
              </p>

              <button
                type="submit"
                disabled={submitting}
                data-membership-submit
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#08152B] px-7 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#13294B] disabled:opacity-60"
              >
                <span>{submitting ? "Sending Registration..." : "Submit Registration"}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function MembershipRegistration() {
  return (
    <section className="py-6 pb-20 sm:py-8 sm:pb-24">
      <Suspense
        fallback={
          <div className="nit-wrap py-16 text-center font-mono text-xs uppercase text-[#5B6D87]">
            Loading registration form...
          </div>
        }
      >
        <MembershipFormInner />
      </Suspense>
    </section>
  );
}
