// ═══════════════════════════════════════════════════════════════
// EventsContext.js — THE LIST OF EVENTS, SHARED WITH THE WHOLE APP
// Starts from EVENTS_DATA (data.js). The admin can add or delete events;
// the result is kept in the browser's localStorage so it survives a refresh.
// Any component can call useEvents() to get:
//   events, addEvent(), deleteEvent(), resetEvents()
//
// Note: localStorage belongs to ONE browser. To share the admin's changes
// with every visitor, this would be swapped for a database (e.g. Firestore).
// ═══════════════════════════════════════════════════════════════
import { createContext, useContext, useState } from "react";
import { EVENTS_DATA } from "./data";

const EventsContext = createContext(null);

// Bump the version when EVENTS_DATA changes in a way that should replace
// what visitors already have stored.
const STORAGE_KEY = "alula.events.v2";

export function useEvents() {
  return useContext(EventsContext);
}

// Read the stored list, or fall back to the default data
function loadEvents() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(stored)) return stored;
  } catch (e) {
    // Bad JSON → ignore it and use the defaults
  }
  return EVENTS_DATA;
}

export function EventsProvider({ children }) {
  // The function form runs loadEvents() only once, on the first render
  const [events, setEvents] = useState(loadEvents);

  // Update state AND save to localStorage in one step
  const save = (next) => {
    setEvents(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  // ─── ADD ───
  // New id = highest id + 1, so ids are never reused
  const addEvent = (fields) => {
    const id = events.reduce((max, e) => Math.max(max, e.id), 0) + 1;
    const event = { ...fields, id, image: null };
    save([...events, event]);
    return event;
  };

  // ─── DELETE ───
  const deleteEvent = (id) => save(events.filter((e) => e.id !== id));

  // ─── RESET to the original data.js list ───
  const resetEvents = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEvents(EVENTS_DATA);
  };

  return (
    <EventsContext.Provider value={{ events, addEvent, deleteEvent, resetEvents }}>
      {children}
    </EventsContext.Provider>
  );
}
