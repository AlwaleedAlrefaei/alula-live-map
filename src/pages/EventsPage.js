// ═══════════════════════════════════════════════════════════════
// EventsPage.js — ALL EVENTS with search, sort and category filter
// The list is rebuilt on every render from the pieces of state below.
// Signed-in users also see a booking summary, and can hide the events
// that clash with their bookings (those are greyed out otherwise).
// ═══════════════════════════════════════════════════════════════
import React, { useState } from "react";
import { useAuth } from "../AuthContext";
import { useEvents } from "../EventsContext";
import { useBookings } from "../BookingsContext";
import { eventStart } from "../bookingRules";
import EventCard from "../components/EventCard";
import CategoryBar from "../components/CategoryBar";
import "./EventsPage.css";

function EventsPage({ navigate, savedIds, toggleSave }) {
  const { user } = useAuth();
  const { events } = useEvents();
  const { bookedEvents, getStatus } = useBookings();

  // ─── STATE: the user's choices ───
  const [catFilter, setCatFilter] = useState("all");   // selected category
  const [search, setSearch] = useState("");            // text in the search box
  const [sort, setSort] = useState("date");            // "date" | "price" | "name"
  const [hideClashes, setHideClashes] = useState(false); // hide greyed-out events?

  // ─── STEP 1: filter by category ───
  // [...events] makes a copy so sort() below doesn't change the original array
  let filtered = catFilter === "all" ? [...events] : events.filter((e) => e.category === catFilter);

  // ─── STEP 2: filter by search text (title or venue, ignoring upper/lower case) ───
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter((e) => e.title.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q));
  }

  // ─── STEP 3: count clashes, and hide them if asked ───
  const clashCount = filtered.filter((e) => getStatus(e).status === "conflict").length;
  if (hideClashes) filtered = filtered.filter((e) => getStatus(e).status !== "conflict");

  // ─── STEP 4: sort ───
  // By date AND time, so two events on the same day are in the right order
  if (sort === "date") filtered.sort((a, b) => eventStart(a) - eventStart(b));
  else if (sort === "price") filtered.sort((a, b) => a.price - b.price);
  else if (sort === "name") filtered.sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div className="page">
      <div className="feed-header">
        <h1 className="page-title">Events Feed</h1>
        <p className="page-subtitle">Browse all upcoming events in AlUla</p>
      </div>
      {/* Search box and sort dropdown ("controlled inputs": their value comes from state) */}
      <div className="feed-controls">
        <input className="search-input" placeholder="Search events..." value={search}
          onChange={(e) => setSearch(e.target.value)} aria-label="Search events" />
        <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort events">
          <option value="date">Sort by Date</option>
          <option value="price">Sort by Price</option>
          <option value="name">Sort by Name</option>
        </select>
      </div>
      {/* Category buttons */}
      <CategoryBar selected={catFilter} onChange={setCatFilter} />

      {/* ─── BOOKING SUMMARY (signed-in users with at least one booking) ─── */}
      {user && bookedEvents.length > 0 && (
        <div className="booking-summary">
          <span>
            <strong>{bookedEvents.length}</strong> booked
            {clashCount > 0 && <> · <strong>{clashCount}</strong> greyed out because they clash with a booking</>}
          </span>
          <div className="booking-summary-actions">
            {(clashCount > 0 || hideClashes) && (
              <label className="booking-summary-toggle">
                <input type="checkbox" checked={hideClashes} onChange={(e) => setHideClashes(e.target.checked)} />
                Hide clashing events
              </label>
            )}
            <button className="booking-summary-link" onClick={() => navigate("bookings")}>My bookings →</button>
          </div>
        </div>
      )}

      {/* The resulting cards; "key" lets React track each card */}
      <div className="events-grid">
        {filtered.map((ev) => (
          <EventCard key={ev.id} event={ev} navigate={navigate} savedIds={savedIds} toggleSave={toggleSave} />
        ))}
      </div>
      {/* Shown only when nothing matches */}
      {filtered.length === 0 && <p className="empty-msg">No events found matching your criteria.</p>}
    </div>
  );
}

export default EventsPage;
