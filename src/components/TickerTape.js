// ═══════════════════════════════════════════════════════════════
// TickerTape.js — SCROLLING "NEXT EVENT" REMINDER (Home page only)
// Finds the event that starts soonest and scrolls a reminder about it from
// the right edge of the screen to the left edge, over and over.
// Hovering (or focusing it with the keyboard) pauses it; clicking opens the event.
// ═══════════════════════════════════════════════════════════════
import React from "react";
import { useEvents } from "../EventsContext";
import { useBookings } from "../BookingsContext";
import { eventStart, formatCountdown, formatDate, formatTimeRange, isPast } from "../bookingRules";
import "./TickerTape.css";

function TickerTape({ navigate }) {
  const { events } = useEvents();
  const { getStatus } = useBookings();

  // ─── THE NEAREST UPCOMING EVENT ───
  // Drop events that already started, then keep the one with the earliest start.
  const next = events
    .filter((e) => !isPast(e))
    .sort((a, b) => eventStart(a) - eventStart(b))[0];

  // Nothing coming up → no ticker at all
  if (!next) return null;

  // If the user already booked it, remind them instead of inviting them
  const booked = getStatus(next).status === "booked";
  const message = booked
    ? `✓ You're going! "${next.title}" is ${formatCountdown(next)}: ${formatDate(next)}, ${formatTimeRange(next)} at ${next.venue}. See you there!`
    : `Coming up next: "${next.title}" is ${formatCountdown(next)}: ${formatDate(next)}, ${formatTimeRange(next)} at ${next.venue}. Don't miss it, try visiting! Tap for details →`;

  // Longer messages scroll for longer, so the speed stays readable (~ 8 characters/second)
  const duration = `${Math.max(18, Math.round(message.length / 8))}s`;

  return (
    <div className="ticker" role="link" tabIndex={0} aria-label={message}
      onClick={() => navigate("detail", { id: next.id })}
      onKeyDown={(e) => { if (e.key === "Enter") navigate("detail", { id: next.id }); }}>
      <span className="ticker-badge">{booked ? "Your next event" : "Next event"}</span>
      <div className="ticker-window" aria-hidden="true">
        {/* The track starts just off the right edge and slides until it leaves on the left */}
        <div className="ticker-track" style={{ animationDuration: duration }}>
          {message}
        </div>
      </div>
    </div>
  );
}

export default TickerTape;
