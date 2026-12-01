// ═══════════════════════════════════════════════════════════════
// EventsPage.js — ALL EVENTS with search, sort and category filter
// The list is rebuilt on every render from the three pieces of state below.
// ═══════════════════════════════════════════════════════════════
import React, { useState } from "react";
import { EVENTS_DATA } from "../data";
import EventCard from "../components/EventCard";
import CategoryBar from "../components/CategoryBar";
import "./EventsPage.css";

function EventsPage({ navigate, savedIds, toggleSave }) {
  // ─── STATE: the user's choices ───
  const [catFilter, setCatFilter] = useState("all");   // selected category
  const [search, setSearch] = useState("");            // text in the search box
  const [sort, setSort] = useState("date");            // "date" | "price" | "name"

  // ─── STEP 1: filter by category ───
  // [...EVENTS_DATA] makes a copy so sort() below doesn't change the original array
  let filtered = catFilter === "all" ? [...EVENTS_DATA] : EVENTS_DATA.filter((e) => e.category === catFilter);

  // ─── STEP 2: filter by search text (title or venue, ignoring upper/lower case) ───
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter((e) => e.title.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q));
  }

  // ─── STEP 3: sort ───
  // Dates are compared as text, which works because they are "YYYY-MM-DD"
  if (sort === "date") filtered.sort((a, b) => a.date.localeCompare(b.date));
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
