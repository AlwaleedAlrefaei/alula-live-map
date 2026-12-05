// ═══════════════════════════════════════════════════════════════
// HomePage.js — LANDING PAGE
// Sections: ticker (next event) → hero → category filter → AlUla map with event pins →
// first 6 events. Clicking a pin opens a popup (EventModal, below).
// ═══════════════════════════════════════════════════════════════
import React, { useState } from "react";
import { useAuth } from "../AuthContext";
import { useEvents } from "../EventsContext";
import { useBookings } from "../BookingsContext";
import { CATEGORIES, CATEGORY_COLORS, GOOGLE_MAPS_API_KEY } from "../data";
import { describeConflict, eventStart, formatDate, formatTimeRange } from "../bookingRules";
import { usePlacePhoto } from "../usePlacePhotos";
import EventCard from "../components/EventCard";
import CategoryBar from "../components/CategoryBar";
import TickerTape from "../components/TickerTape";
import BookButton from "../components/BookButton";
import "./HomePage.css";

function HomePage({ navigate, savedIds, toggleSave }) {
  // Which category button is selected ("all" = show everything)
  const [selectedCat, setSelectedCat] = useState("all");
  // The event whose popup is open (null = no popup)
  const [selectedEvent, setSelectedEvent] = useState(null);
  const { user } = useAuth();
  const { events } = useEvents();
  const { getStatus } = useBookings();

  // Events that match the selected category (used by the pins and the cards), soonest first
  const filtered = (selectedCat === "all" ? [...events] : events.filter((e) => e.category === selectedCat))
    .sort((a, b) => eventStart(a) - eventStart(b));

  // Google Maps Embed URL centred on AlUla (bigger zoom = closer)
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=AlUla,Saudi+Arabia&zoom=11`;

  return (
    <div className="page">
      {/* ─── TICKER: scrolling reminder of the next event (this page only) ─── */}
      <TickerTape navigate={navigate} />

      {/* ─── HERO BANNER ─── */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Discover AlUla</h1>
          <p className="hero-subtitle">Explore events, heritage sites, and hidden gems — all on one interactive map</p>
        </div>
      </section>

      <section className="section">
        {/* ─── CATEGORY FILTER: clicking a button calls setSelectedCat ─── */}
        <h2 className="section-title">Explore by Category</h2>
        <CategoryBar selected={selectedCat} onChange={setSelectedCat} />
      </section>

      <section className="section">
        {/* ─── MAP: a Google Maps iframe + a row of coloured pin buttons ─── */}
        <h2 className="section-title">AlUla Map</h2>
        <div className="map-container">
          <iframe title="AlUla Map" src={mapEmbedUrl}
            className="map-iframe" allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          {/* One pin per filtered event. Pins sit in a row over the map
              (not at the event's real coordinates). Click → open popup. */}
          <div className="map-pins">
            {/* Pins of events that clash with a booking are greyed out; booked ones get a ring */}
            {filtered.map((ev) => (
              <button key={ev.id} className={`map-pin map-pin-${getStatus(ev).status}`}
                style={{ background: CATEGORY_COLORS[ev.category] || "#D4A574" }}
                title={ev.title} onClick={() => setSelectedEvent(ev)} aria-label={`View ${ev.title}`}>
                {CATEGORIES.find((c) => c.key === ev.category)?.icon || "✦"}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── POPUP: only rendered when an event is selected ─── */}
      {selectedEvent && <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)}
        user={user} savedIds={savedIds} toggleSave={toggleSave} navigate={navigate} />}

      <section className="section">
        {/* ─── EVENT CARDS: first 6 only; "View All" appears if there are more ─── */}
        <h2 className="section-title">Upcoming Events</h2>
        <div className="events-grid">
          {filtered.slice(0, 6).map((ev) => (
            <EventCard key={ev.id} event={ev} navigate={navigate} savedIds={savedIds} toggleSave={toggleSave} />
          ))}
        </div>
        {filtered.length > 6 && (
          <div className="center-wrap">
            <button className="view-all-btn" onClick={() => navigate("events")}>View All Events →</button>
          </div>
        )}
      </section>
    </div>
  );
}

// ═══ EventModal — the popup shown when a map pin is clicked ═══
// Clicking the dark overlay closes it; clicks inside the card are stopped
// (stopPropagation) so they don't reach the overlay and close it.
function EventModal({ event, onClose, user, savedIds, toggleSave, navigate }) {
  const { photoUrl, loading } = usePlacePhoto(event);
  const { getStatus } = useBookings();
  const { status, conflict } = getStatus(event);
  const [imgError, setImgError] = useState(false);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        {/* Photo: placeholder while loading → photo → placeholder if none/failed */}
        {loading ? (
          <div className="modal-img-placeholder"><span>📍</span></div>
        ) : photoUrl && !imgError ? (
          <img src={photoUrl} alt={event.title} className="modal-img"
            onError={() => setImgError(true)} />
        ) : (
          <div className="modal-img-placeholder"><span>📍</span></div>
        )}
        <div className="modal-body">
          <span className="cat-tag" style={{ background: CATEGORY_COLORS[event.category] }}>{event.category}</span>
          <h3 className="modal-title">{event.title}</h3>
          <p className="modal-meta">{event.venue} · {formatDate(event)} · {formatTimeRange(event)}</p>
          {/* Clash warning, the same message the greyed-out card shows */}
          {status === "conflict" && <p className="modal-conflict">⚠ {describeConflict(conflict)}</p>}
          {status === "booked" && <p className="modal-booked">✓ You're booked for this event</p>}
          <p className="modal-desc">{event.description}</p>
          <div className="modal-footer">
            <span className="modal-price">{event.price === 0 ? "Free" : `${event.price} SAR`}</span>
            <div className="modal-actions">
              {/* Save button only for logged-in users */}
              {user && (
                <button className={`save-btn ${savedIds.has(event.id) ? "save-btn-active" : ""}`}
                  onClick={() => toggleSave(event.id)}>
                  {savedIds.has(event.id) ? "♥ Saved" : "♡ Save"}
                </button>
              )}
              <button className="save-btn" onClick={() => { onClose(); navigate("detail", { id: event.id }); }}>
                Details →
              </button>
              <BookButton event={event} navigate={(page, params) => { onClose(); navigate(page, params); }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
