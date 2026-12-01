// ⚠ NOT USED BY THE APP: no page imports this file, so it is not part of the build.
// It is from an earlier version that used a fully interactive Google Map.
// The version the app actually uses is src/usePlacePhotos.js.

import { useState, useEffect, useRef } from "react";

/**
 * usePlacePhotos — fetches real Google Places photos for each event venue.
 * Falls back to event.image (Unsplash) on any error or when no photo is found.
 * Deduplicates requests so each venue is only searched once per session.
 */
function usePlacePhotos(events) {
  const [photoMap, setPhotoMap] = useState({});
  const [loadingIds, setLoadingIds] = useState(new Set());
  const [errorIds, setErrorIds] = useState(new Set());
  const serviceRef = useRef(null);
  const fetchedRef = useRef(new Set());

  useEffect(() => {
    if (
      !window.google ||
      !window.google.maps ||
      !window.google.maps.places
    ) {
      return;
    }

    // Create a hidden div required by PlacesService constructor
    if (!serviceRef.current) {
      const hiddenDiv = document.createElement("div");
      hiddenDiv.style.display = "none";
      document.body.appendChild(hiddenDiv);
      const dummyMap = new window.google.maps.Map(hiddenDiv, {
        center: { lat: 26.6174, lng: 37.9112 },
        zoom: 12,
      });
      serviceRef.current = new window.google.maps.places.PlacesService(dummyMap);
    }

    const service = serviceRef.current;

    events.forEach((event) => {
      if (fetchedRef.current.has(event.id) || !event.placeQuery) return;
      fetchedRef.current.add(event.id);

      // Mark as loading
      setLoadingIds((prev) => new Set([...prev, event.id]));

      const request = {
        query: event.placeQuery,
        location: { lat: event.lat, lng: event.lng },
        radius: 5000,
      };

      service.textSearch(request, (results, status) => {
        setLoadingIds((prev) => {
          const next = new Set(prev);
          next.delete(event.id);
          return next;
        });

        if (
          status === window.google.maps.places.PlacesServiceStatus.OK &&
          results &&
          results.length > 0 &&
          results[0].photos &&
          results[0].photos.length > 0
        ) {
          try {
            const photoUrl = results[0].photos[0].getUrl({
              maxWidth: 800,
              maxHeight: 600,
            });
            setPhotoMap((prev) => ({ ...prev, [event.id]: photoUrl }));
          } catch (err) {
            console.warn(`Could not get photo URL for event ${event.id}:`, err);
            setErrorIds((prev) => new Set([...prev, event.id]));
          }
        } else {
          // No results or no photos — mark as failed (will use fallback)
          setErrorIds((prev) => new Set([...prev, event.id]));
        }
      });
    });
  }, [events]);

  /**
   * Returns the Google Places photo URL if available,
   * otherwise the fallback Unsplash image.
   */
  const getPhoto = (event) => {
    return photoMap[event.id] || event.image;
  };

  /**
   * True while Google Places is still fetching this event's photo.
   */
  const isLoading = (event) => loadingIds.has(event.id);

  /**
   * True if Google Places returned no result for this event.
   */
  const hasError = (event) => errorIds.has(event.id);

  return { photoMap, getPhoto, isLoading, hasError };
}

export default usePlacePhotos;
