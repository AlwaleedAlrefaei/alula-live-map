// ═══════════════════════════════════════════════════════════════
// bookingRules.js — WHEN DO TWO BOOKINGS CLASH?
// Plain functions (no React) used by BookingsContext, the cards,
// the detail page, the ticker and the My Bookings page.
//
// The idea comes from scheduling apps such as Calendly (busy slots are
// greyed out so you can't double-book) and conference agenda apps such as
// Sched/Whova (once you add a session, overlapping sessions are flagged).
//
// Two events clash when:
//   1) their times OVERLAP, or
//   2) they are at DIFFERENT venues and the gap between them is shorter
//      than TRAVEL_BUFFER_MIN (not enough time to drive across AlUla).
// ═══════════════════════════════════════════════════════════════

// Minutes needed to get from one venue to another
export const TRAVEL_BUFFER_MIN = 30;

// Used when an event has no duration (e.g. older saved data)
const DEFAULT_DURATION_MIN = 120;

// ─── START / END AS Date OBJECTS ───
// "2026-12-11" + "20:00" → a Date in the visitor's local time.
export function eventStart(ev) {
  return new Date(`${ev.date}T${ev.time}:00`);
}
export function eventEnd(ev) {
  return new Date(eventStart(ev).getTime() + (ev.duration || DEFAULT_DURATION_MIN) * 60000);
}

// Has the event already started?
export function isPast(ev, now = new Date()) {
  return eventStart(ev) <= now;
}

// ─── DOES "event" CLASH WITH ANY BOOKED EVENT? ───
// Returns null (no clash) or { other, reason, gapMin }:
//   other   the booked event it clashes with
//   reason  "overlap" (times overlap) or "travel" (too little time to travel)
//   gapMin  minutes between the two (only for "travel")
export function findConflict(event, bookedEvents) {
  const start = eventStart(event).getTime();
  const end = eventEnd(event).getTime();

  for (const other of bookedEvents) {
    if (other.id === event.id) continue;
    const oStart = eventStart(other).getTime();
    const oEnd = eventEnd(other).getTime();

    // Same venue → no travel needed; different venue → add the buffer
    const buffer = other.venue === event.venue ? 0 : TRAVEL_BUFFER_MIN * 60000;

    // Standard interval test: A starts before B ends AND B starts before A ends
    if (start < oEnd + buffer && oStart < end + buffer) {
      const overlaps = start < oEnd && oStart < end;
      const gapMin = Math.round(Math.max(start - oEnd, oStart - end) / 60000);
      return { other, reason: overlaps ? "overlap" : "travel", gapMin };
    }
  }
  return null;
}

// One sentence that explains a clash to the user
export function describeConflict(conflict) {
  const { other, reason, gapMin } = conflict;
  if (reason === "overlap") {
    return `Overlaps with your booking "${other.title}" (${formatTimeRange(other)})`;
  }
  return `Only ${gapMin} min after "${other.title}" at ${other.venue}, not enough time to travel`;
}

// ─── FORMATTING HELPERS ───
const pad = (n) => String(n).padStart(2, "0");
const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

// "20:00–23:00"
export function formatTimeRange(ev) {
  return `${hhmm(eventStart(ev))}–${hhmm(eventEnd(ev))}`;
}

// "Fri, 11 Dec 2026"
export function formatDate(ev) {
  return eventStart(ev).toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
}

// "in 9 days" / "tomorrow" / "today"
export function formatCountdown(ev, now = new Date()) {
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(eventStart(ev)) - startOfDay(now)) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}

// "1h 30m" / "45m"
export function formatMinutes(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

// ─── CALENDAR FILE (.ics) ───
// Builds a calendar file with every booking, so the user can add the whole
// trip to Google Calendar / Outlook / Apple Calendar in one go.
export function buildICS(events) {
  const stamp = (d) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T` +
    `${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  // Commas, semicolons and new lines must be escaped in .ics text
  const esc = (t) => String(t).replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AlUla Live Map//Bookings//EN"];
  events.forEach((ev) => {
    lines.push(
      "BEGIN:VEVENT",
      `UID:alula-event-${ev.id}@alulalivemap`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(eventStart(ev))}`,
      `DTEND:${stamp(eventEnd(ev))}`,
      `SUMMARY:${esc(ev.title)}`,
      `LOCATION:${esc(ev.venue + ", AlUla")}`,
      `DESCRIPTION:${esc(ev.description || "")}`,
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
