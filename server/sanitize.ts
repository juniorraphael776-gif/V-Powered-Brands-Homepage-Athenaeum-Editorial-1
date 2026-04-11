/**
 * HTML sanitization helpers — use before inserting ANY user-controlled value
 * into an HTML string (email templates, admin panels, etc.).
 *
 * React JSX escapes by default; these helpers are for plain string templates.
 */

/**
 * Escape the 5 HTML special characters.
 * Use for every user-supplied value inserted into an HTML template.
 *
 * "V Powered Brands <boston>" → "V Powered Brands &lt;boston&gt;"
 * "<script>alert(1)</script>" → "&lt;script&gt;alert(1)&lt;/script&gt;"
 */
export function escapeHtml(raw: unknown): string {
  const s = String(raw ?? "");
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

/**
 * Strip newline/CR/tab/null characters from email subject lines.
 * Prevents SMTP header-injection attacks.
 *
 * "Hello\r\nBcc: attacker@evil.com" → "Hello  Bcc: attacker@evil.com"
 */
export function escapeSubject(raw: unknown): string {
  return String(raw ?? "").replace(/[\r\n\t\0]/g, " ").trim();
}

/**
 * Safe href value for mailto: links.
 * Blocks javascript:, vbscript:, data: protocols.
 * Falls back to "#" if a dangerous scheme is detected.
 *
 * "javascript:alert(1)" → "#"
 * "user@example.com"    → "user@example.com" (unchanged)
 */
export function escapeHref(raw: unknown): string {
  const s = String(raw ?? "").trim();
  if (/^(javascript|vbscript|data):/i.test(s)) return "#";
  return escapeHtml(s);
}

/**
 * Escape user text that will be rendered inside HTML with white-space:pre-wrap.
 * Same as escapeHtml — exposed as a named alias for clarity.
 */
export const escapePreformatted = escapeHtml;
