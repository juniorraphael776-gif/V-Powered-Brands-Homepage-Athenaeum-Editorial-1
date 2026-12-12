import type { Ticket } from "../shared/schema.js";

// Event details — May 21, 2026 · 6:30 PM ET (UTC-4 in summer = EDT)
// 6:30 PM EDT = 22:30 UTC ; 3-hour event ends 1:30 AM UTC May 22
const EVENT = {
  title: "Powered by Purpose: The Launch",
  description:
    "Join V Powered Brands for an electrifying evening of connection, inspiration, and community. This isn't just a launch party — it's the beginning of a movement.",
  location: "UMass Club, 1 Beacon Street, Boston, MA 02108",
  dtStart: "20260521T223000Z", // 6:30 PM EDT
  dtEnd: "20260522T013000Z",   // 9:30 PM EDT
  organizer: "mailto:hello@vpoweredbrands.com",
};

function escapeICS(str: string): string {
  return str
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

export function generateICS(ticket: Ticket): string {
  const uid = `${ticket.id}@vpoweredbrands.com`;
  const now = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//V Powered Brands//Powered by Purpose 2026//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART:${EVENT.dtStart}`,
    `DTEND:${EVENT.dtEnd}`,
    `SUMMARY:${escapeICS(EVENT.title)}`,
    `DESCRIPTION:${escapeICS(EVENT.description)}`,
    `LOCATION:${escapeICS(EVENT.location)}`,
    `ORGANIZER;CN=V Powered Brands:${EVENT.organizer}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Reminder",
    "TRIGGER:-PT1H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
