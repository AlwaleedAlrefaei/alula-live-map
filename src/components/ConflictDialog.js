// ═══════════════════════════════════════════════════════════════
// ConflictDialog.js — "THESE TWO EVENTS CLASH" POP-UP
// Shows the event already booked next to the one the user wants,
// on a mini timeline, then lets them keep the booking or swap it.
// ═══════════════════════════════════════════════════════════════
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { describeConflict, eventStart, eventEnd, formatDate, formatTimeRange } from "../bookingRules";
import "./BookButton.css";

function ConflictDialog({ event, conflict, onKeep, onSwap }) {
  const { other } = conflict;

  // Escape key closes the dialog
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onKeep(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKeep]);

  // ─── MINI TIMELINE ───
  // Place both events as bars on a shared time scale (earliest start → latest end)
  const from = Math.min(eventStart(event), eventStart(other));
  const to = Math.max(eventEnd(event), eventEnd(other));
  const bar = (ev) => ({
    left: `${((eventStart(ev) - from) / (to - from)) * 100}%`,
    width: `${((eventEnd(ev) - eventStart(ev)) / (to - from)) * 100}%`,
  });

  return (
    // createPortal draws the dialog at the end of <body>, so a card it was opened
    // from (which may be greyed out or animated) can't clip or fade it.
    // React still passes clicks up to that card, so they are stopped here.
    createPortal(
    <div className="modal-overlay" onClick={(e) => { e.stopPropagation(); onKeep(); }}>
      <div className="conflict-card" role="dialog" aria-modal="true" aria-labelledby="conflict-title"
        onClick={(e) => e.stopPropagation()}>
        <p className="conflict-eyebrow">⚠ Time clash</p>
        <h3 id="conflict-title" className="conflict-title">You can't be in two places at once</h3>
        <p className="conflict-reason">{describeConflict(conflict)}.</p>

        <div className="conflict-timeline" aria-hidden="true">
          <div className="conflict-row">
            <span className="conflict-row-label">Booked</span>
            <div className="conflict-track"><div className="conflict-bar conflict-bar-booked" style={bar(other)} /></div>
          </div>
          <div className="conflict-row">
            <span className="conflict-row-label">New</span>
            <div className="conflict-track"><div className="conflict-bar conflict-bar-new" style={bar(event)} /></div>
          </div>
        </div>

        <div className="conflict-compare">
          <div className="conflict-option">
            <span className="conflict-tag">Your booking</span>
            <strong>{other.title}</strong>
            <span>{formatDate(other)} · {formatTimeRange(other)}</span>
            <span>{other.venue}</span>
          </div>
          <div className="conflict-option conflict-option-new">
            <span className="conflict-tag">Wants to book</span>
            <strong>{event.title}</strong>
            <span>{formatDate(event)} · {formatTimeRange(event)}</span>
            <span>{event.venue}</span>
          </div>
        </div>

        <div className="conflict-actions">
          <button className="save-btn" onClick={onKeep} autoFocus>Keep my booking</button>
          <button className="detail-btn" onClick={onSwap}>Swap to this event</button>
        </div>
      </div>
    </div>,
    document.body
  ));
}

export default ConflictDialog;
