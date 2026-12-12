import assert from "node:assert/strict";
import test from "node:test";
import { parseMembershipPayload } from "@/lib/validation/membership";

const VALID_PAYLOAD = {
  fullName: "Raghavendra Rao",
  email: "raghav@nitwaah.example",
  phone: "+91 98765 43210",
  batchYear: 2002,
  branch: "CSE",
  degree: "B.Tech / B.E.",
  rollNumber: "98CS104",
  headlineRole: "Principal Engineer · Hyderabad",
  industry: "Tech & AI",
  hyderabadZone: "HITEC City",
  linkedInUrl: "https://www.linkedin.com/in/raghavendra-rao",
};

test("parseMembershipPayload accepts valid input and strips CR/LF injection characters", () => {
  const result = parseMembershipPayload({
    ...VALID_PAYLOAD,
    fullName: "  Raghavendra\r\nBcc: evil@attacker.test  ",
  });

  assert.equal(result.error, undefined);
  assert.ok(result.data);
  assert.equal(result.data.fullName, "Raghavendra Bcc: evil@attacker.test");
  assert.equal(result.data.batchYear, 2002);
  assert.equal(result.data.branch, "CSE");
});

test("parseMembershipPayload rejects unsafe LinkedIn protocols and out-of-range batch years", () => {
  const badUrl = parseMembershipPayload({
    ...VALID_PAYLOAD,
    linkedInUrl: "javascript:alert(1)",
  });
  assert.match(badUrl.error ?? "", /http\(s\)/i);

  const badYear = parseMembershipPayload({
    ...VALID_PAYLOAD,
    batchYear: 1950,
  });
  assert.match(badYear.error ?? "", /1959/);

  const badBranch = parseMembershipPayload({
    ...VALID_PAYLOAD,
    branch: "AERO",
  });
  assert.match(badBranch.error ?? "", /branch/i);
});

test("parseMembershipPayload allows omitted optional fields", () => {
  const result = parseMembershipPayload({
    ...VALID_PAYLOAD,
    rollNumber: "",
    linkedInUrl: "",
  });

  assert.equal(result.error, undefined);
  assert.equal(result.data?.rollNumber, "");
  assert.equal(result.data?.linkedInUrl, "");
});
