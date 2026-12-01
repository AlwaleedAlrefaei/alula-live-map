// ═══════════════════════════════════════════════════════════════
// SavedPage.js — THE USER'S SAVED EVENTS (protected page)
// Logged out → "Sign In Required" message.
// Logged in → the events whose ids are in savedIds (from App.js).
// ═══════════════════════════════════════════════════════════════
import React from "react";
import { useAuth } from "../AuthContext";
import { EVENTS_DATA } from "../data";
import EventCard from "../components/EventCard";
import "./SavedPage.css";

function SavedPage({ navigate, savedIds, toggleSave }) {
  const { user } = useAuth();

  // ─── PROTECTION: block users who are not logged in ───
  if (!user) {
    return (
      <div className="page">
        <div className="protected-msg">
          <span className="lock-icon" role="img" aria-label="locked">🔒</span>
          <h2 className="protected-title">Sign In Required</h2>
          <p className="protected-subtitle">You need to be signed in to view your saved events and create plans.</p>
          <button className="auth-submit" onClick={() => navigate("login")}>Sign In</button>
        </div>
      </div>
    );
  }

  // Keep only the events the user has hearted
  const savedEvents = EVENTS_DATA.filter((e) => savedIds.has(e.id));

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
