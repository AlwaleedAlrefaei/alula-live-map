// ═══════════════════════════════════════════════════════════════
// data.js — ALL THE APP'S DATA (no database)
// Every page imports from here. Change this file and every page changes.
// ═══════════════════════════════════════════════════════════════

// ─── GOOGLE MAPS KEY ───
// Used by the map iframes (HomePage, DetailPage) and the venue photo search
// (usePlacePhotos.js). If this key is wrong, maps and photos stop working.
// The key itself lives in .env; googleMapsConfig.js reads it, and we re-export it here.
export { GOOGLE_MAPS_API_KEY } from "./googleMapsConfig";

// ─── EVENTS ───
// The list of events shown across the app (2026–27 winter season).
// Each event has:
//   id          unique number (used for saving, keys, and opening the detail page)
//   title       event name
//   category    must match a key in CATEGORIES / CATEGORY_COLORS below
//   venue       place name (also used to search Google for a photo)
//   date, time  "YYYY-MM-DD" and "HH:MM" (date sorting compares these as text)
//   price       in SAR; 0 is shown as "Free"
//   description shown on the popup and detail page
//   placeId     Google place id (not currently used by the pages)
//   lat, lng    coordinates for the detail map, weather and directions
//   ticketUrl   "Book Tickets" link ("#" = placeholder)
export const EVENTS_DATA = [
  {
    id: 1, title: "Maraya Concert Night", category: "concert",
    venue: "Maraya Concert Hall", date: "2026-12-11", time: "20:00",
    price: 250,
    description: "An unforgettable evening of live music at the world's largest mirrored building, reflecting the stunning AlUla desert landscape.",
    image: null,
    placeId: "ChIJLwBBpKynORURN8KI4FP7VJI",
    lat: 26.6174, lng: 37.9112, ticketUrl: "#"
  },
  {
    id: 2, title: "Old Town Heritage Walk", category: "heritage",
    venue: "AlUla Old Town", date: "2026-12-13", time: "09:00",
    price: 0,
    description: "Guided walking tour through the ancient mud-brick houses and labyrinth alleys of AlUla's 900-year-old Old Town.",
    image: null,
    placeId: "ChIJP0pPfqKnORUR2iqMJBKjHQQ",
    lat: 26.6236, lng: 37.9167, ticketUrl: "#"
  },
  {
    id: 3, title: "Hegra After Dark", category: "heritage",
    venue: "Hegra (Mada'in Salih)", date: "2026-12-18", time: "19:30",
    price: 180,
    description: "Experience Saudi Arabia's first UNESCO World Heritage Site illuminated under the stars with a guided night tour of the Nabataean tombs.",
    image: null,
    placeId: "ChIJ4zetaqPKORURHQHcVUhDFAQ",
    lat: 26.7752, lng: 37.9528, ticketUrl: "#"
  },
  {
    id: 4, title: "Desert Stargazing Experience", category: "nature",
    venue: "Harrat Viewpoint", date: "2026-12-20", time: "21:00",
    price: 120,
    description: "Join expert astronomers for a guided stargazing session in one of the darkest skies in the region, with telescopes and hot beverages.",
    image: null,
    placeId: "ChIJdwNfBPjJORURhkHfxH8CEAE",
    lat: 26.5894, lng: 37.8856, ticketUrl: "#"
  },
  {
    id: 5, title: "AlUla Food Festival", category: "restaurant",
    venue: "AlUla Old Town Plaza", date: "2026-12-26", time: "17:00",
    price: 50,
    description: "Taste local and international cuisines from top chefs, featuring traditional Hejazi dishes and modern fusion bites.",
    image: null,
    placeId: "ChIJP0pPfqKnORUR2iqMJBKjHQQ",
    lat: 26.6345, lng: 37.9234, ticketUrl: "#"
  },
  {
    id: 6, title: "Elephant Rock Sunset Tour", category: "nature",
    venue: "Jabal AlFil (Elephant Rock)", date: "2027-01-02", time: "16:45",
    price: 80,
    description: "Watch the sunset paint Elephant Rock in golden hues while enjoying traditional Arabic coffee and dates.",
    image: null,
    placeId: "ChIJgUO3_QjKORURE2SE9gKFCAE",
    lat: 26.6903, lng: 37.8381, ticketUrl: "#"
  },
  {
    id: 7, title: "AlJadidah Arts District Exhibition", category: "exhibition",
    venue: "AlJadidah Arts District", date: "2027-01-08", time: "10:00",
    price: 0,
    description: "Contemporary art installations by Saudi and international artists, inspired by AlUla's ancient landscapes and cultural heritage.",
    image: null,
    placeId: "ChIJLwBBpKynORURN8KI4FP7VJI",
    lat: 26.6178, lng: 37.9202, ticketUrl: "#"
  },
  {
    id: 8, title: "Incense Road Cycling Rally", category: "festival",
    venue: "AlUla Cycling Track", date: "2027-01-15", time: "07:00",
    price: 150,
    description: "A 40km cycling rally along the ancient Incense Route, passing through canyons and rock formations with rest stops and refreshments.",
    image: null,
    placeId: "ChIJ4zetaqPKORURHQHcVUhDFAQ",
    lat: 26.6412, lng: 37.9345, ticketUrl: "#"
  },
  {
    id: 9, title: "Souq AlUla Night Market", category: "shopping",
    venue: "AlUla Old Town Souq", date: "2027-01-22", time: "18:00",
    price: 0,
    description: "Browse handcrafted goods, perfumes, dates, and traditional textiles at the vibrant night market in AlUla's historic souq.",
    image: null,
    placeId: "ChIJP0pPfqKnORUR2iqMJBKjHQQ",
    lat: 26.6241, lng: 37.9171, ticketUrl: "#"
  },
  {
    id: 10, title: "Dadan Kingdom Archaeological Tour", category: "heritage",
    venue: "Dadan Archaeological Site", date: "2027-01-29", time: "08:00",
    price: 100,
    description: "Explore the ancient capital of the Dadan and Lihyan kingdoms with expert archaeologists explaining 3,000 years of history.",
    image: null,
    placeId: "ChIJn6ZzOp6nORURlK2jJl1ECQQ",
    lat: 26.6156, lng: 37.9089, ticketUrl: "#"
  }
];

// ─── CATEGORIES ───
// The filter buttons shown by CategoryBar (Home and Events pages).
// "key" must match an event's category; "all" shows everything.
export const CATEGORIES = [
  { key: "all", label: "All", icon: "✦" },
  { key: "concert", label: "Concerts", icon: "♫" },
  { key: "heritage", label: "Heritage", icon: "🏛" },
  { key: "nature", label: "Nature", icon: "☀" },
  { key: "restaurant", label: "Food", icon: "✿" },
  { key: "festival", label: "Festivals", icon: "⚑" },
  { key: "exhibition", label: "Exhibitions", icon: "◈" },
  { key: "shopping", label: "Shopping", icon: "⬡" },
];

// ─── CATEGORY COLORS ───
// Colour for each category's tag and map pin, used on every page.
export const CATEGORY_COLORS = {
  concert: "#E74C3C",
  heritage: "#D4A574",
  nature: "#27AE60",
  restaurant: "#E67E22",
  festival: "#9B59B6",
  exhibition: "#3498DB",
  shopping: "#F1C40F",
};
