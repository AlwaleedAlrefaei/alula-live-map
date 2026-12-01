// ⚠ NOT USED BY THE APP: no page imports this file, so it is not part of the build.
// It is from an earlier version that used a fully interactive Google Map.
// MapComponent: interactive map with markers at real coordinates and in-app directions.
// Needs the @react-google-maps/api package, which is NOT installed.

import React, { useState, useCallback, useRef } from "react";
import {
  GoogleMap,
  Marker,
  InfoWindow,
  DirectionsRenderer,
} from "@react-google-maps/api";
import { CATEGORY_COLORS, CATEGORIES } from "../data";
import {
  ALULA_CENTER,
  DEFAULT_ZOOM,
  MAP_STYLES,
} from "../googleMapsConfig";
import "./MapComponent.css";

const containerStyle = {
  width: "100%",
  height: "100%",
};

const mapOptions = {
  styles: MAP_STYLES,
  disableDefaultUI: false,
  zoomControl: true,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: true,
};

function MapComponent({ events, onEventClick, onMapLoad, userLocation }) {
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [directions, setDirections] = useState(null);
  const [directionsError, setDirectionsError] = useState("");
  const mapRef = useRef(null);

  const onLoad = useCallback((map) => {
    mapRef.current = map;
    if (onMapLoad) onMapLoad(map);
  }, [onMapLoad]);

  const handleMarkerClick = (event) => {
    setSelectedMarker(event);
    setDirections(null);
    setDirectionsError("");
  };

  const handleGetDirections = (event) => {
    setDirectionsError("");

    if (!userLocation) {
      // Try to get user's location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const origin = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };
            fetchDirections(origin, { lat: event.lat, lng: event.lng });
          },
          () => {
            setDirectionsError(
              "Location access denied. Using AlUla center as starting point."
            );
            fetchDirections(ALULA_CENTER, { lat: event.lat, lng: event.lng });
          }
        );
      } else {
        fetchDirections(ALULA_CENTER, { lat: event.lat, lng: event.lng });
      }
    } else {
      fetchDirections(userLocation, { lat: event.lat, lng: event.lng });
    }
  };

  const fetchDirections = (origin, destination) => {
    const directionsService = new window.google.maps.DirectionsService();

    directionsService.route(
      {
        origin: origin,
        destination: destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          setDirections(result);
        } else {
          setDirectionsError("Could not calculate directions. Try again later.");
        }
      }
    );
  };

  const clearDirections = () => {
    setDirections(null);
    setDirectionsError("");
  };

  return (
    <div className="map-wrapper">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={ALULA_CENTER}
        zoom={DEFAULT_ZOOM}
        options={mapOptions}
        onLoad={onLoad}
      >
        {/* Event Markers */}
        {events.map((event) => (
          <Marker
            key={event.id}
            position={{ lat: event.lat, lng: event.lng }}
            title={event.title}
            onClick={() => handleMarkerClick(event)}
            icon={{
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: CATEGORY_COLORS[event.category] || "#D4A574",
              fillOpacity: 1,
              strokeColor: "#0D0D0D",
              strokeWeight: 2,
            }}
          />
        ))}

        {/* Info Window */}
        {selectedMarker && (
          <InfoWindow
            position={{ lat: selectedMarker.lat, lng: selectedMarker.lng }}
            onCloseClick={() => {
              setSelectedMarker(null);
              clearDirections();
            }}
          >
            <div className="info-window">
              <img
                src={selectedMarker.image}
                alt={selectedMarker.title}
                className="info-window-img"
              />
              <h3 className="info-window-title">{selectedMarker.title}</h3>
              <p className="info-window-venue">{selectedMarker.venue}</p>
              <p className="info-window-meta">
                {selectedMarker.date} · {selectedMarker.time} ·{" "}
                {selectedMarker.price === 0
                  ? "Free"
                  : `${selectedMarker.price} SAR`}
              </p>
              <div className="info-window-actions">
                <button
                  className="info-btn info-btn-primary"
                  onClick={() => onEventClick(selectedMarker)}
                >
                  View Details
                </button>
                <button
                  className="info-btn info-btn-secondary"
                  onClick={() => handleGetDirections(selectedMarker)}
                >
                  Get Directions
                </button>
              </div>
              {directionsError && (
                <p className="info-window-error">{directionsError}</p>
              )}
            </div>
          </InfoWindow>
        )}

        {/* Directions Renderer */}
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              polylineOptions: {
                strokeColor: "#D4A574",
                strokeWeight: 4,
              },
              suppressMarkers: false,
            }}
          />
        )}
      </GoogleMap>

      {/* Directions Info Panel */}
      {directions && (
        <div className="directions-panel">
          <div className="directions-header">
            <h4 className="directions-title">Directions</h4>
            <button className="directions-close" onClick={clearDirections}>
              ✕
            </button>
          </div>
          <p className="directions-info">
            <span className="directions-label">Distance:</span>{" "}
            {directions.routes[0].legs[0].distance.text}
          </p>
          <p className="directions-info">
            <span className="directions-label">Duration:</span>{" "}
            {directions.routes[0].legs[0].duration.text}
          </p>
        </div>
      )}

      {/* Map Legend */}
      <div className="map-legend">
        {CATEGORIES.filter((c) => c.key !== "all").map((cat) => (
          <div className="legend-item" key={cat.key}>
            <span
              className="legend-dot"
              style={{ background: CATEGORY_COLORS[cat.key] }}
            ></span>
            <span className="legend-label">{cat.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MapComponent;
