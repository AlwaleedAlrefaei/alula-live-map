// ═══════════════════════════════════════════════════════════════
// BookingsPage.js — MY BOOKINGS: THE USER'S TRIP ITINERARY (protected page)
// Only reachable when logged in: App.js wraps it in <ProtectedRoute>.
//   • summary: number of bookings, days, total cost, next event countdown
//   • a timeline grouped by day, showing free time between bookings
//   • cancel (with Undo) and "Add to calendar" (.ics download)
// ═══════════════════════════════════════════════════════════════
import React from "react";
import { useBookings } from "../BookingsContext";
import { useToast } from "../components/Toast";
import { CATEGORY_COLORS } from "../data";
import {
  buildICS, eventEnd, eventStart, formatCountdown, formatDate, formatMinutes, formatTimeRange, isPast,
} from "../bookingRules";
import "./BookingsPage.css";

function BookingsPage({ navigate }) {
  const { bookedEvents, cancel, book } = useBookings();
  const showToast = useToast();

  // bookedEvents is already in time order (see BookingsContext.js)
  const upcoming = bookedEvents.filter((e) => !isPast(e));
  const past = bookedEvents.filter((e) => isPast(e));
  const total = bookedEvents.reduce((sum, e) => sum + e.price, 0);

  // ─── GROUP UPCOMING BOOKINGS BY DAY ───
  // { "2026-12-11": [event, event], "2026-12-13": [event] }
  const byDay = {};
  upcoming.forEach((e) => { (byDay[e.date] = byDay[e.date] || []).push(e); });

  const handleCancel = (ev) => {
    cancel(ev.id);
    showToast(`Booking for "${ev.title}" cancelled`, { label: "Undo", onClick: () => book(ev.id) });
  };

  // ─── DOWNLOAD .ics ───
  // Make a file in memory (Blob), click a hidden link to download it, then clean up.
  const downloadCalendar = () => {
    const blob = new Blob([buildICS(upcoming)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "alula-bookings.ics";
    a.click();
    URL.revokeObjectURL(url);
  };

  // ─── EMPTY STATE ───
  if (bookedEvents.length === 0) {
    return (
      <div className="page">
        <div className="feed-header">
          <h1 className="page-title">My Bookings</h1>
          <p className="page-subtitle">Your AlUla itinerary</p>
        </div>
        <div className="protected-msg">
          <p className="empty-msg">No bookings yet. Book an event and it will appear here as a day-by-day plan.
            Events that clash with a booking are greyed out, so you can't double-book.</p>
          <button className="view-all-btn" onClick={() => navigate("events")}>Browse Events →</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="feed-header">
        <h1 className="page-title">My Bookings</h1>
        <p className="page-subtitle">Your AlUla itinerary, clash-free</p>
      </div>

      {/* ─── SUMMARY TILES ─── */}
      <div className="bk-summary">
        <div className="bk-tile"><span className="bk-tile-value">{upcoming.length}</span><span className="bk-tile-label">Upcoming</span></div>
        <div className="bk-tile"><span className="bk-tile-value">{Object.keys(byDay).length}</span><span className="bk-tile-label">Days planned</span></div>
        <div className="bk-tile"><span className="bk-tile-value">{total === 0 ? "Free" : `${total} SAR`}</span><span className="bk-tile-label">Total</span></div>
        <div className="bk-tile">
          <span className="bk-tile-value">{upcoming[0] ? formatCountdown(upcoming[0]) : "-"}</span>
          <span className="bk-tile-label">Next event</span>
        </div>
      </div>

      {upcoming.length > 0 && (
        <div className="bk-toolbar">
          <button className="view-all-btn" onClick={downloadCalendar}>📅 Add all to calendar (.ics)</button>
          <button className="view-all-btn" onClick={() => navigate("events")}>+ Book more</button>
        </div>
      )}

      {/* ─── TIMELINE, ONE BLOCK PER DAY ─── */}
      <div className="bk-timeline">
        {Object.entries(byDay).map(([date, dayEvents]) => (
          <section key={date} className="bk-day">
            <h2 className="bk-day-title">{formatDate(dayEvents[0])}</h2>
            {dayEvents.map((ev, i) => {
              // Free time between the previous booking's end and this one's start
              const prev = dayEvents[i - 1];
              const gap = prev ? Math.round((eventStart(ev) - eventEnd(prev)) / 60000) : null;
              return (
                <React.Fragment key={ev.id}>
                  {gap !== null && (
                    <div className="bk-gap">
                      {formatMinutes(gap)} free{prev.venue === ev.venue ? ", same venue" : `, travel to ${ev.venue}`}
                    </div>
                  )}
                  <BookingRow event={ev} navigate={navigate} onCancel={() => handleCancel(ev)} />
                </React.Fragment>
              );
            })}
          </section>
        ))}
      </div>

      {/* ─── PAST BOOKINGS (faded, no cancel) ─── */}
      {past.length > 0 && (
        <div className="bk-timeline">
          <section className="bk-day bk-day-past">
            <h2 className="bk-day-title">Past</h2>
            {past.map((ev) => <BookingRow key={ev.id} event={ev} navigate={navigate} />)}
          </section>
        </div>
      )}
    </div>
  );
}

// ═══ One booking in the timeline ═══
// onCancel is left out for past bookings, so no Cancel button is shown
function BookingRow({ event, navigate, onCancel }) {
  return (
    <div className="bk-row" style={{ borderLeftColor: CATEGORY_COLORS[event.category] || "#d4a574" }}>
      <div className="bk-time">{formatTimeRange(event)}</div>
      <div className="bk-info">
        <span className="bk-title" onClick={() => navigate("detail", { id: event.id })}>{event.title}</span>
        <span className="bk-venue">{event.venue} · {event.price === 0 ? "Free" : `${event.price} SAR`}</span>
      </div>
      <div className="bk-actions">
        <a className="bk-link" href={`https://www.google.com/maps/dir/?api=1&destination=${event.lat},${event.lng}`}
          target="_blank" rel="noopener noreferrer">Directions</a>
        {onCancel && <button className="bk-cancel" onClick={onCancel}>Cancel</button>}
      </div>
    </div>
  );
}

export default BookingsPage;
