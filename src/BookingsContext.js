// ═══════════════════════════════════════════════════════════════
// BookingsContext.js — THE SIGNED-IN USER'S BOOKINGS
// Each user's bookings are kept in localStorage under their Firebase uid,
// so they survive a refresh and two accounts on one browser don't mix.
// Any component can call useBookings() to get:
//   bookedEvents   the booked events, in time order
//   getStatus(ev)  { status: "booked" | "conflict" | "past" | "available", conflict }
//   book(id), cancel(id), swap(newId, oldId)
// The clash rules themselves live in bookingRules.js.
// ═══════════════════════════════════════════════════════════════
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { useEvents } from "./EventsContext";
import { eventStart, findConflict, isPast } from "./bookingRules";

const BookingsContext = createContext(null);

export function useBookings() {
  return useContext(BookingsContext);
}

export function BookingsProvider({ children }) {
  const { user } = useAuth();
  const { events } = useEvents();

  // Logged out → no key → no bookings
  const storageKey = user ? `alula.bookings.${user.uid}` : null;
  const [bookedIds, setBookedIds] = useState([]);

  // ─── LOAD when the user logs in, logs out, or switches account ───
  useEffect(() => {
    if (!storageKey) { setBookedIds([]); return; }
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey));
      setBookedIds(Array.isArray(stored) ? stored : []);
    } catch (e) {
      setBookedIds([]);
    }
  }, [storageKey]);

  // Change the list AND save it for this user
  const update = (change) => {
    setBookedIds((prev) => {
      const next = change(prev);
      if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  };

  const book = (id) => update((prev) => (prev.includes(id) ? prev : [...prev, id]));
  const cancel = (id) => update((prev) => prev.filter((x) => x !== id));
  // Replace one booking with another (used by "Swap booking" in the clash dialog)
  const swap = (newId, oldId) => update((prev) => [...prev.filter((x) => x !== oldId), newId]);

  // Booked events that still exist (the admin may have deleted some), earliest first.
  // useMemo only recalculates when the bookings or the events change.
  const bookedEvents = useMemo(
    () => events.filter((e) => bookedIds.includes(e.id)).sort((a, b) => eventStart(a) - eventStart(b)),
    [events, bookedIds]
  );

  // ─── STATUS OF ANY EVENT for this user ───
  const getStatus = (event) => {
    if (bookedIds.includes(event.id)) return { status: "booked", conflict: null };
    if (isPast(event)) return { status: "past", conflict: null };
    const conflict = findConflict(event, bookedEvents);
    if (conflict) return { status: "conflict", conflict };
    return { status: "available", conflict: null };
  };

  return (
    <BookingsContext.Provider value={{ bookedEvents, getStatus, book, cancel, swap }}>
      {children}
    </BookingsContext.Provider>
  );
}
