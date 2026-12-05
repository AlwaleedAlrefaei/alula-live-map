// ═══════════════════════════════════════════════════════════════
// BookButton.js — ONE BUTTON THAT HANDLES EVERY BOOKING STATE
// Used on event cards, the map popup and the detail page.
//   logged out → "Sign in to book"   (goes to the login page)
//   available  → "Book spot"          (books it, toast with "View bookings")
//   booked     → "✓ Booked"           (click to cancel, toast with "Undo")
//   conflict   → "⚠ Time clash"       (opens ConflictDialog: keep or swap)
//   past       → "Event ended"        (disabled)
// ═══════════════════════════════════════════════════════════════
import React, { useState } from "react";
import { useAuth } from "../AuthContext";
import { useBookings } from "../BookingsContext";
import { useToast } from "./Toast";
import ConflictDialog from "./ConflictDialog";
import "./BookButton.css";

// size: "sm" for cards, "lg" for the detail page
function BookButton({ event, navigate, size = "sm" }) {
  const { user } = useAuth();
  const { getStatus, book, cancel, swap } = useBookings();
  const showToast = useToast();
  // Is the "time clash" dialog open?
  const [showConflict, setShowConflict] = useState(false);

  const { status, conflict } = getStatus(event);
  const className = `book-btn book-btn-${size} book-btn-${status}`;

  // The button may sit inside a clickable card: stop the click (and Enter key)
  // from also opening the detail page.
  const stop = (e) => e.stopPropagation();

  const handleClick = (e) => {
    stop(e);
    if (!user) { navigate("login"); return; }
    if (status === "available") {
      book(event.id);
      showToast(`Booked "${event.title}"`, { label: "View bookings", onClick: () => navigate("bookings") });
    } else if (status === "booked") {
      cancel(event.id);
      showToast(`Booking for "${event.title}" cancelled`, { label: "Undo", onClick: () => book(event.id) });
    } else if (status === "conflict") {
      setShowConflict(true);
    }
  };

  // Called from the dialog: drop the old booking, keep this one
  const handleSwap = () => {
    const old = conflict.other;
    swap(event.id, old.id);
    setShowConflict(false);
    showToast(`Swapped "${old.title}" for "${event.title}"`, {
      label: "Undo", onClick: () => swap(old.id, event.id),
    });
  };

  let label = "Book spot";
  if (!user) label = "Sign in to book";
  else if (status === "booked") label = "✓ Booked";
  else if (status === "conflict") label = "⚠ Time clash";
  else if (status === "past") label = "Event ended";

  return (
    <>
      <button className={className} onClick={handleClick} onKeyDown={stop}
        disabled={status === "past"}
        // Screen readers hear what clicking will do, not just the label
        aria-label={status === "booked" ? `Booked. Cancel booking for ${event.title}` : `${label}: ${event.title}`}
        title={status === "booked" ? "Click to cancel this booking" : undefined}>
        {label}
      </button>
      {showConflict && conflict && (
        <ConflictDialog event={event} conflict={conflict}
          onKeep={() => setShowConflict(false)} onSwap={handleSwap} />
      )}
    </>
  );
}

export default BookButton;
