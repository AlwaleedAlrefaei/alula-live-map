// ⚠ NOT USED BY THE APP: no page imports this file, so it is not part of the build.
// It is from an earlier version that used a fully interactive Google Map.
// PlacesSearch: search box that looks up places in AlUla with Google Places.

import React, { useState, useRef, useEffect } from "react";
import "./PlacesSearch.css";

function PlacesSearch({ map, onPlaceSelected }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const serviceRef = useRef(null);

  useEffect(() => {
    if (map && window.google) {
      serviceRef.current = new window.google.maps.places.PlacesService(map);
    }
  }, [map]);

  const handleSearch = () => {
    if (!query.trim() || !serviceRef.current) return;

    setLoading(true);
    const request = {
      query: query + " AlUla Saudi Arabia",
      location: { lat: 26.6174, lng: 37.9112 },
      radius: 50000,
    };

    serviceRef.current.textSearch(request, (results, status) => {
      setLoading(false);
      if (
        status === window.google.maps.places.PlacesServiceStatus.OK &&
        results
      ) {
        setResults(results.slice(0, 5));
      } else {
        setResults([]);
      }
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleSelect = (place) => {
    if (onPlaceSelected) {
      onPlaceSelected({
        name: place.name,
        address: place.formatted_address,
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
        rating: place.rating,
        totalRatings: place.user_ratings_total,
        types: place.types,
        placeId: place.place_id,
      });
    }
    setResults([]);
    setQuery("");
  };

  return (
    <div className="places-search">
      <div className="places-search-bar">
        <input
          ref={inputRef}
          className="places-search-input"
          placeholder="Search restaurants, hotels, attractions in AlUla..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Search places in AlUla"
        />
        <button
          className="places-search-btn"
          onClick={handleSearch}
          disabled={loading}
        >
          {loading ? "..." : "Search"}
        </button>
      </div>

      {results.length > 0 && (
        <div className="places-results">
          {results.map((place, idx) => (
            <div
              key={place.place_id || idx}
              className="places-result-item"
              onClick={() => handleSelect(place)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSelect(place);
              }}
            >
              <div className="places-result-info">
                <h4 className="places-result-name">{place.name}</h4>
                <p className="places-result-address">
                  {place.formatted_address}
                </p>
              </div>
              {place.rating && (
                <div className="places-result-rating">
                  <span className="rating-star">★</span> {place.rating}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PlacesSearch;
