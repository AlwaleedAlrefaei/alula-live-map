// ═══════════════════════════════════════════════════════════════
// EventCard.js — ONE EVENT CARD
// Reused on the Home, Events, Places and Saved pages.
// Shows photo, category, title, venue, date/time, price and a Book button.
// Click (or press Enter) to open the event's detail page.
//
// Booking states (from BookingsContext):
//   booked   → green border + "✓ Booked" badge
//   conflict → the whole card is GREYED OUT, with a note saying which
//              booking it clashes with (it can still be opened or swapped)
// ═══════════════════════════════════════════════════════════════
import React, { useState } from "react";
import { useAuth } from "../AuthContext";
import { useBookings } from "../BookingsContext";
import { CATEGORY_COLORS } from "../data";
import { describeConflict, formatTimeRange } from "../bookingRules";
import { usePlacePhoto } from "../usePlacePhotos";
import BookButton from "./BookButton";
import "./EventCard.css";

// Props come from the page: the event object + navigation and saving functions from App.js
function EventCard({ event, navigate, savedIds, toggleSave }) {
  const { user } = useAuth();
  const { getStatus } = useBookings();
  const { status, conflict } = getStatus(event);
  // Real venue photo from Google Places (see usePlacePhotos.js)
  const { photoUrl, loading } = usePlacePhoto(event);
  // Becomes true if the photo URL fails to load, so we show the placeholder instead
  const [imgError, setImgError] = useState(false);

  return (
    <article className={`event-card event-card-${status}`}
      onClick={() => navigate("detail", { id: event.id })} role="button" tabIndex={0}
      // Only react to Enter on the card itself, not on a button inside it
      onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) navigate("detail", { id: event.id }); }}>
      <div className="event-card-img-wrap">
        {/* Photo: placeholder while loading → photo → placeholder if none/failed */}
        {loading ? (
          <div className="event-card-img-placeholder">
            <span className="placeholder-icon">📍</span>
          </div>
        ) : photoUrl && !imgError ? (
          <img src={photoUrl} alt={event.title} className="event-card-img" loading="lazy"
            onError={() => setImgError(true)} />
        ) : (
          <div className="event-card-img-placeholder">
            <span className="placeholder-icon">📍</span>
          </div>
        )}
        {/* Category tag, coloured from CATEGORY_COLORS in data.js */}
        <span className="event-card-cat" style={{ background: CATEGORY_COLORS[event.category] }}>{event.category}</span>
        {/* Booking badge at the bottom of the photo */}
        {status === "booked" && <span className="event-card-badge event-card-badge-booked">✓ Booked</span>}
        {status === "conflict" && <span className="event-card-badge event-card-badge-conflict">⚠ Time clash</span>}
        {status === "past" && <span className="event-card-badge event-card-badge-past">Ended</span>}
        {/* Heart button, only for logged-in users.
            stopPropagation() stops the click from also opening the detail page. */}
        {user && (
          <button className="event-card-save" onClick={(e) => { e.stopPropagation(); toggleSave(event.id); }}
            aria-label={savedIds.has(event.id) ? "Unsave event" : "Save event"}>
            {savedIds.has(event.id) ? "♥" : "♡"}
          </button>
        )}
      </div>
      {/* Text part of the card */}
      <div className="event-card-body">
        <h3 className="event-card-title">{event.title}</h3>
        <p className="event-card-venue">{event.venue}</p>
        <div className="event-card-meta">
          <span>{event.date} · {formatTimeRange(event)}</span>
          {/* Price 0 is shown as "Free" */}
          <span className="event-card-price">{event.price === 0 ? "Free" : `${event.price} SAR`}</span>
        </div>
        {/* Why this card is greyed out */}
        {status === "conflict" && <p className="event-card-clash-note">{describeConflict(conflict)}</p>}
        <div className="event-card-actions">
          <BookButton event={event} navigate={navigate} />
        </div>
      </div>
    </article>
  );
}

export default EventCard;
