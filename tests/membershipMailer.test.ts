import assert from "node:assert/strict";
import test from "node:test";
import {
  buildMailtoHref,
  buildMembershipEmailContent,
  escapeHtml,
} from "@/lib/mailer/membershipMailer";

test("escapeHtml neutralizes HTML injection characters", () => {
  assert.equal(
    escapeHtml(`<script>alert("x&y'z")</script>`),
    "&lt;script&gt;alert(&quot;x&amp;y&#39;z&quot;)&lt;/script&gt;"
  );
});

test("buildMembershipEmailContent formats subject, plain text, and escaped HTML safely", () => {
  const email = buildMembershipEmailContent({
    fullName: "Ananya <Test> Rao",
    email: "ananya@nitwaah.example",
    phone: "+91 90000 11111",
    batchYear: 2012,
    branch: "ECE",
    degree: "B.Tech / B.E.",
    rollNumber: "",
    headlineRole: "Silicon Lead & Mentor",
    industry: "DeepTech & Semiconductor",
    hyderabadZone: "Gachibowli",
    linkedInUrl: "",
  });

  assert.equal(email.subject, "[NITWAAH New Member] Ananya <Test> Rao (2012 ECE)");
  assert.match(email.plainText, /2012 · ECE \(B\.Tech \/ B\.E\.\)/);
  assert.match(email.plainText, /Institute Roll No\.: Not provided/);
  assert.match(email.html, /Ananya &lt;Test&gt; Rao/);
  assert.doesNotMatch(email.html, /<Test>/);
});

test("buildMailtoHref encodes recipient, subject, and body properly", () => {
  const href = buildMailtoHref("desk@nitwaah.in", "Hello & Welcome", "Line 1\nLine 2");
  assert.ok(href.startsWith("mailto:desk%40nitwaah.in?subject=Hello%20%26%20Welcome&body="));
});
