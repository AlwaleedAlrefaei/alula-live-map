// ═══════════════════════════════════════════════════════════════
// SavedPage.js — THE USER'S SAVED EVENTS (protected page)
// Only reachable when logged in: App.js wraps it in <ProtectedRoute>.
// Shows the events whose ids are in savedIds (from App.js).
// ═══════════════════════════════════════════════════════════════
import React from "react";
import { useEvents } from "../EventsContext";
import EventCard from "../components/EventCard";
import "./SavedPage.css";

function SavedPage({ navigate, savedIds, toggleSave }) {
  const { events } = useEvents();
  // Keep only the events the user has hearted
  const savedEvents = events.filter((e) => savedIds.has(e.id));

  return (
    <div className="page">
      <div className="feed-header">
        <h1 className="page-title">Your Saved Events</h1>
        <p className="page-subtitle">Plan your AlUla adventure</p>
      </div>
      {/* Nothing saved yet → message + button; otherwise → the cards */}
      {savedEvents.length === 0 ? (
        <div className="protected-msg">
          <p className="empty-msg">You haven't saved any events yet. Browse the events and tap the heart to save.</p>
          <button className="view-all-btn" onClick={() => navigate("events")}>Browse Events →</button>
        </div>
      ) : (
        <div className="events-grid">
          {savedEvents.map((ev) => (
            <EventCard key={ev.id} event={ev} navigate={navigate} savedIds={savedIds} toggleSave={toggleSave} />
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedPage;
