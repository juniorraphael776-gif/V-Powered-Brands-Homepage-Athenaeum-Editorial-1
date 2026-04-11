/**
 * Self-running XSS sanitization tests.
 * Run with:  npx tsx server/__tests__/sanitize.test.ts
 *
 * Exit code 0 = all pass.  Non-zero = failures found.
 */

import { escapeHtml, escapeSubject, escapeHref, maskEmail, maskName, maskToken } from "../sanitize";
import assert from "node:assert/strict";

let passed = 0;
let failed = 0;

function test(label: string, fn: () => void) {
  try {
    fn();
    console.log(`  ✓  ${label}`);
    passed++;
  } catch (err: any) {
    console.error(`  ✗  ${label}`);
    console.error(`     ${err.message}`);
    failed++;
  }
}

/* ── escapeHtml ─────────────────────────────────────────── */

console.log("\nescapeHtml");

test("passes plain text unchanged", () => {
  assert.equal(escapeHtml("Hello, World!"), "Hello, World!");
});

test("escapes <script> tag", () => {
  const out = escapeHtml("<script>alert(1)</script>");
  assert.doesNotMatch(out, /<script>/i);
  assert.match(out, /&lt;script&gt;/);
});

test("escapes <img> with onerror", () => {
  const out = escapeHtml('<img src=x onerror=alert(1)>');
  assert.doesNotMatch(out, /<img/i);
  assert.match(out, /&lt;img/);
});

test("escapes & ampersand", () => {
  assert.equal(escapeHtml("A & B"), "A &amp; B");
});

test("escapes double quotes", () => {
  assert.equal(escapeHtml('say "hi"'), "say &quot;hi&quot;");
});

test("escapes single quotes", () => {
  assert.equal(escapeHtml("it's"), "it&#x27;s");
});

test("escapes > and <", () => {
  assert.equal(escapeHtml("1 < 2 > 0"), "1 &lt; 2 &gt; 0");
});

test("handles undefined/null gracefully", () => {
  assert.equal(escapeHtml(undefined as any), "");
  assert.equal(escapeHtml(null as any), "");
});

test("handles number input gracefully", () => {
  assert.equal(escapeHtml(42 as any), "42");
});

test("script tag in name field", () => {
  const name = '<script>document.cookie="stolen"</script>';
  const out  = escapeHtml(name);
  assert.doesNotMatch(out, /<script>/i);
});

test("SVG onload payload", () => {
  const payload = '<svg onload=alert(1)>';
  const out = escapeHtml(payload);
  assert.doesNotMatch(out, /<svg/i);
  assert.match(out, /&lt;svg/);
});

test("event handler attribute payload", () => {
  const payload = '" onmouseover="alert(1)';
  const out = escapeHtml(payload);
  assert.doesNotMatch(out, /".*onmouseover/);
  assert.match(out, /&quot;/);
});

/* ── escapeSubject ──────────────────────────────────────── */

console.log("\nescapeSubject");

test("passes normal subject unchanged", () => {
  const s = "Re: Your message — V Powered Brands";
  assert.equal(escapeSubject(s), s);
});

test("strips \\r\\n (SMTP header injection)", () => {
  const payload = "Hello\r\nBcc: attacker@evil.com";
  const out = escapeSubject(payload);
  assert.doesNotMatch(out, /\r/);
  assert.doesNotMatch(out, /\n/);
  assert.match(out, /Hello/);
});

test("strips \\n alone", () => {
  const payload = "Subject\nX-Injected: yes";
  assert.doesNotMatch(escapeSubject(payload), /\n/);
});

test("strips null bytes", () => {
  const payload = "Hello\0World";
  assert.doesNotMatch(escapeSubject(payload), /\0/);
});

test("handles undefined gracefully", () => {
  assert.equal(typeof escapeSubject(undefined as any), "string");
});

/* ── escapeHref ─────────────────────────────────────────── */

console.log("\nescapeHref");

test("allows normal mailto", () => {
  const out = escapeHref("vanessa@vpoweredbrands.com");
  assert.match(out, /vanessa@vpoweredbrands\.com/);
});

test("blocks javascript: protocol", () => {
  assert.equal(escapeHref("javascript:alert(1)"), "#");
});

test("blocks JAVASCRIPT: (uppercase)", () => {
  assert.equal(escapeHref("JAVASCRIPT:alert(1)"), "#");
});

test("blocks vbscript: protocol", () => {
  assert.equal(escapeHref("vbscript:MsgBox(1)"), "#");
});

test("blocks data: protocol", () => {
  assert.equal(escapeHref("data:text/html,<script>alert(1)</script>"), "#");
});

test("blocks javascript: with leading whitespace", () => {
  assert.equal(escapeHref("   javascript:alert(1)"), "#");
});

test("escapes < in href", () => {
  const out = escapeHref('user"<script>"@example.com');
  assert.doesNotMatch(out, /<script>/);
});

/* ── maskEmail ──────────────────────────────────────────── */

console.log("\nmaskEmail");

test("masks standard email", () => {
  assert.equal(maskEmail("john.doe@example.com"), "jo***@example.com");
});

test("masks short local part", () => {
  assert.equal(maskEmail("a@b.com"), "a***@b.com");
});

test("masks 2-char local part", () => {
  assert.equal(maskEmail("ab@test.org"), "ab***@test.org");
});

test("masks long local part — shows only first 2 chars", () => {
  const out = maskEmail("verylongemail@domain.com");
  assert.match(out, /^ve\*{3}@domain\.com$/);
});

test("returns *** for non-email input", () => {
  assert.equal(maskEmail("notanemail"), "***");
});

test("handles undefined gracefully", () => {
  assert.match(maskEmail(undefined as any), /\*\*\*/);
});

test("never exposes full email", () => {
  const email = "vanessa@vpoweredbrands.com";
  const out = maskEmail(email);
  assert.notEqual(out, email);
  assert.doesNotMatch(out, /vanessa@/);
});

/* ── maskName ───────────────────────────────────────────── */

console.log("\nmaskName");

test("returns initials for full name", () => {
  assert.equal(maskName("Jane Marie Doe"), "J.M.D.");
});

test("returns initial for single name", () => {
  assert.equal(maskName("Jane"), "J.");
});

test("uppercases initials", () => {
  assert.equal(maskName("alice bob"), "A.B.");
});

test("returns [name] for empty input", () => {
  assert.equal(maskName(""), "[name]");
});

test("never returns full name", () => {
  const full = "John Doe";
  assert.notEqual(maskName(full), full);
  assert.doesNotMatch(maskName(full), /John/);
});

/* ── maskToken ──────────────────────────────────────────── */

console.log("\nmaskToken");

test("truncates long Stripe session ID", () => {
  const id  = "cs_live_aBcDeFg1234567890XYZ";
  const out = maskToken(id);
  assert.match(out, /\.\.\.$/);
  assert.doesNotMatch(out, /XYZ/);
});

test("keeps short tokens unchanged", () => {
  assert.equal(maskToken("short"), "short");
});

test("shows only first 12 chars by default", () => {
  const id  = "cs_live_aBcDeFgHiJkLmNoPqRsTuV";
  const out = maskToken(id);
  assert.equal(out, "cs_live_aBcD...");
});

test("custom visibleChars respected", () => {
  const out = maskToken("abcdefghij", 4);
  assert.equal(out, "abcd...");
});

test("handles undefined gracefully", () => {
  assert.equal(typeof maskToken(undefined as any), "string");
});

/* ── Summary ────────────────────────────────────────────── */

console.log(`\n${"─".repeat(45)}`);
console.log(`  ${passed} passed, ${failed} failed`);
console.log(`${"─".repeat(45)}\n`);

if (failed > 0) process.exit(1);
