// ═══════════════════════════════════════════════════════════════
// AdminPage.js — MANAGE EVENTS (admins only)
// App.js wraps it in <AdminRoute>, so normal users never reach it.
//   • form to ADD an event (validated before saving)
//   • table of every event with a DELETE button
//   • RESET back to the original events in data.js
// Changes go through EventsContext, so every page updates right away.
// ═══════════════════════════════════════════════════════════════
import React, { useState } from "react";
import { useEvents } from "../EventsContext";
import { useToast } from "../components/Toast";
import { CATEGORIES } from "../data";
import { eventStart, formatTimeRange, isPast } from "../bookingRules";
import "./LoginPage.css";
import "./AdminPage.css";

// An empty form. lat/lng default to the centre of AlUla.
const EMPTY_FORM = {
  title: "", category: "heritage", venue: "", date: "", time: "18:00",
  duration: "120", price: "0", lat: "26.6084", lng: "37.9232", description: "",
};

function AdminPage({ navigate }) {
  const { events, addEvent, deleteEvent, resetEvents } = useEvents();
  const showToast = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // Update one field: set("title")(e) → form.title = e.target.value
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // ─── VALIDATION ───
  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.venue.trim()) e.venue = "Venue is required";
    if (!form.date) e.date = "Date is required";
    if (!form.time) e.time = "Time is required";
    if (!(Number(form.duration) > 0)) e.duration = "Duration must be more than 0 minutes";
    if (form.price === "" || Number(form.price) < 0) e.price = "Price must be 0 or more";
    if (form.lat === "" || isNaN(Number(form.lat))) e.lat = "Latitude must be a number";
    if (form.lng === "" || isNaN(Number(form.lng))) e.lng = "Longitude must be a number";
    if (!form.description.trim()) e.description = "Description is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ─── ADD ───
  // Numbers come from the inputs as text, so they are converted here
  const handleAdd = () => {
    if (!validate()) return;
    const created = addEvent({
      title: form.title.trim(), category: form.category, venue: form.venue.trim(),
      date: form.date, time: form.time, duration: Number(form.duration), price: Number(form.price),
      lat: Number(form.lat), lng: Number(form.lng), description: form.description.trim(),
    });
    setForm(EMPTY_FORM);
    showToast(`Added "${created.title}"`, { label: "View", onClick: () => navigate("detail", { id: created.id }) });
  };

  // ─── DELETE ───
  const handleDelete = (ev) => {
    if (!window.confirm(`Delete "${ev.title}"? This cannot be undone.`)) return;
    deleteEvent(ev.id);
    showToast(`Deleted "${ev.title}"`);
  };

  // ─── RESET ───
  const handleReset = () => {
    if (!window.confirm("Replace all events with the original list? Added events will be lost.")) return;
    resetEvents();
    showToast("Events reset to the original list");
  };

  // Small helper so every field has the same label + input + error layout
  const field = (name, label, props = {}) => (
    <div className="field-group">
      <label className="field-label" htmlFor={`admin-${name}`}>{label}</label>
      <input id={`admin-${name}`} className={`auth-input ${errors[name] ? "input-error" : ""}`}
        value={form[name]} onChange={set(name)} {...props} />
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  const sorted = [...events].sort((a, b) => eventStart(a) - eventStart(b));
  const upcomingCount = events.filter((e) => !isPast(e)).length;

  return (
    <div className="page">
      <div className="feed-header">
        <p className="admin-eyebrow">Admin</p>
        <h1 className="page-title">Manage Events</h1>
        <p className="page-subtitle">{events.length} events · {upcomingCount} upcoming</p>
      </div>

      <div className="admin-layout">
        {/* ─── ADD EVENT FORM ─── */}
        <section className="admin-panel">
          <h2 className="admin-panel-title">Add an event</h2>
          {field("title", "Title", { placeholder: "e.g. Sunset Yoga at Hegra" })}
          <div className="field-group">
            <label className="field-label" htmlFor="admin-category">Category</label>
            <select id="admin-category" className="auth-input" value={form.category} onChange={set("category")}>
              {/* Every category except "All" */}
              {CATEGORIES.filter((c) => c.key !== "all").map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>
          {field("venue", "Venue", { placeholder: "e.g. Hegra (Mada'in Salih)" })}
          <div className="admin-row">
            {field("date", "Date", { type: "date" })}
            {field("time", "Start time", { type: "time" })}
          </div>
          <div className="admin-row">
            {field("duration", "Duration (minutes)", { type: "number", min: 1 })}
            {field("price", "Price (SAR, 0 = free)", { type: "number", min: 0 })}
          </div>
          <div className="admin-row">
            {field("lat", "Latitude", { type: "number", step: "any" })}
            {field("lng", "Longitude", { type: "number", step: "any" })}
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="admin-description">Description</label>
            <textarea id="admin-description" rows={4}
              className={`auth-input admin-textarea ${errors.description ? "input-error" : ""}`}
              value={form.description} onChange={set("description")} />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>
          <button className="auth-submit" onClick={handleAdd}>Add Event</button>
        </section>

        {/* ─── ALL EVENTS ─── */}
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">All events</h2>
            <button className="admin-reset-btn" onClick={handleReset}>Reset to defaults</button>
          </div>
          {sorted.length === 0 && <p className="empty-msg">No events. Add one, or reset to the defaults.</p>}
          <ul className="admin-list">
            {sorted.map((ev) => (
              <li key={ev.id} className={`admin-item ${isPast(ev) ? "admin-item-past" : ""}`}>
                <div className="admin-item-info">
                  <span className="admin-item-title" onClick={() => navigate("detail", { id: ev.id })}>{ev.title}</span>
                  <span className="admin-item-meta">
                    {ev.date} · {formatTimeRange(ev)} · {ev.venue} · {ev.price === 0 ? "Free" : `${ev.price} SAR`}
                  </span>
                </div>
                <button className="admin-delete-btn" onClick={() => handleDelete(ev)}
                  aria-label={`Delete ${ev.title}`}>Delete</button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default AdminPage;
