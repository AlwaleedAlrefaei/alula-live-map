// ═══════════════════════════════════════════════════════════════
// usePlacePhotos.js — REAL VENUE PHOTOS FROM GOOGLE PLACES
// Exports a custom hook, usePlacePhoto(event), used by EventCard,
// the HomePage popup and DetailPage. It returns { photoUrl, loading }.
// Steps: load Google Maps script → search the venue → take its first photo.
// ═══════════════════════════════════════════════════════════════
import { useState, useEffect } from "react";
import { GOOGLE_MAPS_API_KEY } from "./data";

// ─── Load Google Maps JS API ───
// Adds the Google Maps <script> to the page only ONCE.
// - If it is already loaded, finish immediately.
// - If it is loading, every caller waits on the same Promise.
let mapsLoadingPromise = null;

function loadGoogleMaps() {
  if (window.google?.maps?.places) return Promise.resolve();
  if (mapsLoadingPromise) return mapsLoadingPromise;

  mapsLoadingPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(script);
  });

  return mapsLoadingPromise;
}

// ─── PlacesService singleton ───
// Creates the Google Places search service once and reuses it.
// Google requires an HTML element to create it, so we give it an empty <div>.
let placesService = null;
function getPlacesService() {
  if (placesService) return placesService;
  const div = document.getElementById("google-maps-attr") || document.createElement("div");
  placesService = new window.google.maps.places.PlacesService(div);
  return placesService;
}

// ─── Photo cache (keyed by search query) ───
// Remembers photo URLs we already found so each venue is searched only once.
const photoCache = {};

// ─── Search for a place by name + location, get its photo ───
// Text-searches Google within 5 km of the event's coordinates and returns
// the first result that has a photo (800px wide), or null if none is found.
function searchPlacePhoto(query, lat, lng) {
  const cacheKey = query;
  if (photoCache[cacheKey]) return Promise.resolve(photoCache[cacheKey]);

  return new Promise((resolve) => {
    const service = getPlacesService();
    const location = new window.google.maps.LatLng(lat, lng);

    service.textSearch(
      { query: query, location: location, radius: 5000 },
      (results, status) => {
        if (
          status === window.google.maps.places.PlacesServiceStatus.OK &&
          results &&
          results.length > 0
        ) {
          // Find the first result that has photos
          for (const place of results) {
            if (place.photos && place.photos.length > 0) {
              const url = place.photos[0].getUrl({ maxWidth: 800 });
              photoCache[cacheKey] = url;
              resolve(url);
              return;
            }
          }
        }
        // Fallback: no photo found, resolve null
        resolve(null);
      }
    );
  });
}

// ─── React Hook: fetch photo for an event ───
// The search uses the event's venue name + "AlUla Saudi Arabia".
export function usePlacePhoto(event) {
  const query = event?.venue;
  const lat = event?.lat;
  const lng = event?.lng;

  const [photoUrl, setPhotoUrl] = useState(photoCache[query] || null);
  const [loading, setLoading] = useState(!photoCache[query] && !!query);

  // Runs when the venue or coordinates change.
  useEffect(() => {
    // Nothing to search for, or already cached → no network request
    if (!query || !lat || !lng) { setLoading(false); return; }
    if (photoCache[query]) { setPhotoUrl(photoCache[query]); setLoading(false); return; }

    // If the card disappears before the photo arrives, "cancelled" stops us
    // from updating state on a component that no longer exists.
    let cancelled = false;

    const doFetch = async () => {
      try {
        await loadGoogleMaps();
        const url = await searchPlacePhoto(query + " AlUla Saudi Arabia", lat, lng);
        if (!cancelled) {
          setPhotoUrl(url);
          setLoading(false);
        }
      } catch (err) {
        console.error("Error fetching place photo:", err);
        if (!cancelled) setLoading(false);
      }
    };

    doFetch();
    // Cleanup function: React runs this when the component unmounts
    return () => { cancelled = true; };
  }, [query, lat, lng]);

  return { photoUrl, loading };
}
