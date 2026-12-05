// ═══════════════════════════════════════════════════════════════
// DetailPage.js — ONE EVENT IN FULL
// Shows photo, info, a zoomed map, live weather (Open-Meteo API),
// a Google Maps directions link and the Book button.
// If the event clashes with a booking, a banner explains why and offers a swap.
// Admins also get a Delete button.
// ═══════════════════════════════════════════════════════════════
import React, { useState, useEffect } from "react";
import { useAuth } from "../AuthContext";
import { useEvents } from "../EventsContext";
import { useBookings } from "../BookingsContext";
import { CATEGORY_COLORS, GOOGLE_MAPS_API_KEY } from "../data";
import { describeConflict, formatDate, formatMinutes, formatTimeRange } from "../bookingRules";
import BookButton from "../components/BookButton";
import { useToast } from "../components/Toast";
import { usePlacePhoto } from "../usePlacePhotos";
import "./DetailPage.css";

function DetailPage({ navigate, params, savedIds, toggleSave }) {
  const { user } = useAuth();
  const { events, deleteEvent } = useEvents();
  const { getStatus } = useBookings();
  const showToast = useToast();
  // Find the event whose id was passed in navigate("detail", { id })
  const event = events.find((e) => e.id === params.id);
  const { photoUrl, loading: photoLoading } = usePlacePhoto(event);
  const [imgError, setImgError] = useState(false);
  // Weather data from the API, and whether it is still loading
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);

  // ─── FETCH LIVE WEATHER ───
  // Runs after the page renders, and again only if the event changes.
  // Open-Meteo is free and needs no API key. It returns the CURRENT weather
  // at the venue's coordinates (temperature and wind speed).
  useEffect(() => {
    if (!event) return;
    setWeatherLoading(true);
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${event.lat}&longitude=${event.lng}&current_weather=true`)
      .then((r) => {
        // fetch() only rejects on network errors, so a 4xx/5xx must be turned into an error here
        if (!r.ok) throw new Error(`Weather request failed with status ${r.status}`);
        return r.json();
      })
      .then((data) => { setWeather(data.current_weather); setWeatherLoading(false); })
      .catch((error) => {
        // The page shows "Weather data unavailable"; the console keeps the real reason for debugging
        console.error("Weather API error:", error);
        setWeatherLoading(false);
      });
  }, [event]);

  // Wrong or missing id → show a message instead of crashing
  if (!event) return <div className="page"><p className="empty-msg">Event not found.</p></div>;

  const { status, conflict } = getStatus(event);

  // ─── ADMIN: delete this event ───
  const handleDelete = () => {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    deleteEvent(event.id);
    showToast(`Deleted "${event.title}"`);
    navigate("events");
  };

  // Map iframe zoomed in on the venue's coordinates
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=${event.lat},${event.lng}&zoom=15`;

  return (
    <div className="page">
      <button className="back-btn" onClick={() => navigate("events")}>← Back to Events</button>
      {/* ─── EVENT CARD ─── */}
      <div className="detail-card">
        {photoLoading ? (
          <div className="detail-img-placeholder"><span className="placeholder-icon-lg">📍</span></div>
        ) : photoUrl && !imgError ? (
          <img src={photoUrl} alt={event.title} className="detail-img"
            onError={() => setImgError(true)} />
        ) : (
          <div className="detail-img-placeholder"><span className="placeholder-icon-lg">📍</span></div>
        )}
        <div className="detail-body">
          {/* Category tag + Save button (logged-in users only) */}
          <div className="detail-top">
            <span className="cat-tag" style={{ background: CATEGORY_COLORS[event.category] }}>{event.category}</span>
            {user && (
              <button className={`save-btn ${savedIds.has(event.id) ? "save-btn-active" : ""}`}
                onClick={() => toggleSave(event.id)}>
                {savedIds.has(event.id) ? "♥ Saved" : "♡ Save"}
              </button>
            )}
          </div>
          <h1 className="detail-title">{event.title}</h1>

          {/* ─── BOOKING BANNER: booked / clashes with a booking ─── */}
          {status === "booked" && (
            <div className="detail-banner detail-banner-booked" role="status">
              ✓ You're booked for this event. It's on your <span className="detail-banner-link" onClick={() => navigate("bookings")}>itinerary</span>.
            </div>
          )}
          {status === "conflict" && (
            <div className="detail-banner detail-banner-conflict" role="status">
              <strong>⚠ Time clash.</strong> {describeConflict(conflict)}.{" "}
              Use the <em>Time clash</em> button below to compare them and swap if you prefer this one.
            </div>
          )}
          {/* Venue, date, time, price */}
          <div className="detail-meta">
            <div className="meta-item"><span className="meta-icon">📍</span>{event.venue}</div>
            <div className="meta-item"><span className="meta-icon">📅</span>{formatDate(event)}</div>
            <div className="meta-item"><span className="meta-icon">🕐</span>{formatTimeRange(event)} ({formatMinutes(event.duration || 120)})</div>
            <div className="meta-item"><span className="meta-icon">💰</span>{event.price === 0 ? "Free" : `${event.price} SAR`}</div>
          </div>
          <p className="detail-desc">{event.description}</p>

          {/* ─── MAP OF THE VENUE ─── */}
          <div className="detail-map-container">
            <h3 className="weather-title">Venue Location</h3>
            <iframe title={`Map of ${event.venue}`} src={mapEmbedUrl}
              className="detail-map-iframe" allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>

          {/* ─── WEATHER: loading → data → "unavailable" if the request failed ─── */}
          <div className="weather-box">
            <h3 className="weather-title">Current Weather at Venue</h3>
            {weatherLoading ? (
              <p className="weather-loading">Loading weather data...</p>
            ) : weather ? (
              <div className="weather-info">
                <span className="weather-temp">{weather.temperature}°C</span>
                <span className="weather-wind">Wind: {weather.windspeed} km/h</span>
              </div>
            ) : (
              <p className="weather-loading">Weather data unavailable</p>
            )}
          </div>

          {/* ─── LINKS: open Google Maps directions / tickets in a new tab ─── */}
          <div className="detail-actions">
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${event.lat},${event.lng}`}
              target="_blank" rel="noopener noreferrer" className="directions-btn">Get Directions →</a>
            <BookButton event={event} navigate={navigate} size="lg" />
          </div>

          {/* ─── ADMIN ONLY ─── */}
          {user?.isAdmin && (
            <div className="detail-admin">
              <span>Admin tools</span>
              <button className="admin-delete-btn" onClick={handleDelete}>Delete event</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DetailPage;
