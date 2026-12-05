// ═══════════════════════════════════════════════════════════════
// PlacesPage.js — PLACES TO VISIT
// Same cards as the Events page, but only for place-type categories.
// Reuses EventsPage.css for the layout.
// ═══════════════════════════════════════════════════════════════
import React from "react";
import { useEvents } from "../EventsContext";
import EventCard from "../components/EventCard";
import "./EventsPage.css";

function PlacesPage({ navigate, savedIds, toggleSave }) {
  const { events } = useEvents();
  // Keep only heritage, nature, food (restaurant) and shopping events
  const places = events.filter((e) => ["heritage", "nature", "restaurant", "shopping"].includes(e.category));
  return (
    <div className="page">
      <div className="feed-header">
        <h1 className="page-title">Places to Visit</h1>
        <p className="page-subtitle">Explore AlUla's heritage, nature, dining, and shopping</p>
      </div>
      <div className="events-grid">
        {places.map((ev) => (
          <EventCard key={ev.id} event={ev} navigate={navigate} savedIds={savedIds} toggleSave={toggleSave} />
        ))}
      </div>
    </div>
  );
}

export default PlacesPage;
