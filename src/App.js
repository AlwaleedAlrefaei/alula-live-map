// ═══════════════════════════════════════════════════════════════
// App.js — THE APP SHELL ("the brain")
// - Wraps everything in AuthProvider so every component knows who is logged in.
// - Keeps track of which page is showing (route) and which events are saved.
// - Always renders: Navbar  →  the current page  →  Footer.
// ═══════════════════════════════════════════════════════════════
import React, { useState, useCallback } from "react";
import { AuthProvider, useAuth } from "./AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import EventsPage from "./pages/EventsPage";
import PlacesPage from "./pages/PlacesPage";
import DetailPage from "./pages/DetailPage";
import LoginPage from "./pages/LoginPage";
import SavedPage from "./pages/SavedPage";
import "./App.css";

function AppContent() {
  // ─── STATE ───
  // route: which page is on screen + extra info for it (e.g. { id: 3 } for DetailPage).
  // We don't use React Router: changing this state is how we "change pages".
  const [route, setRoute] = useState({ page: "home", params: {} });

  // savedIds: a Set of event ids the user has saved (hearted).
  // Stored in memory only, so it resets when the page is refreshed.
  const [savedIds, setSavedIds] = useState(new Set());

  // loading is true while Firebase is still checking if the user is logged in
  const { loading } = useAuth();

  // ─── NAVIGATION ───
  // Passed down to every page/component so they can switch pages,
  // e.g. navigate("detail", { id: 3 }). Also scrolls back to the top.
  // useCallback keeps the same function between renders.
  const navigate = useCallback((page, params = {}) => {
    setRoute({ page, params });
    window.scrollTo(0, 0);
  }, []);

  // ─── SAVE / UNSAVE AN EVENT ───
  // We copy the Set (new Set(prev)) instead of changing it directly,
  // because React only re-renders when it receives a NEW object.
  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ─── LOADING SCREEN ───
  // Show loading while Firebase checks auth state
  if (loading) {
    return (
      <div className="app">
        <div className="loading-screen">
          <span className="loading-logo">◆</span>
          <p className="loading-text">Loading...</p>
        </div>
      </div>
    );
  }

  // ─── PICK THE PAGE TO SHOW ───
  // Each page receives the functions/data it needs as props.
  // Any unknown page name falls back to the HomePage (default).
  let content;
  switch (route.page) {
    case "login":
      content = <LoginPage navigate={navigate} />;
      break;
    case "events":
      content = <EventsPage navigate={navigate} savedIds={savedIds} toggleSave={toggleSave} />;
      break;
    case "places":
      content = <PlacesPage navigate={navigate} savedIds={savedIds} toggleSave={toggleSave} />;
      break;
    case "detail":
      content = <DetailPage navigate={navigate} params={route.params} savedIds={savedIds} toggleSave={toggleSave} />;
      break;
    case "saved":
      content = <SavedPage navigate={navigate} savedIds={savedIds} toggleSave={toggleSave} />;
      break;
    default:
      content = <HomePage navigate={navigate} savedIds={savedIds} toggleSave={toggleSave} />;
  }

  // ─── LAYOUT ───
  // Same layout on every page: navbar on top, page in the middle, footer at the bottom.
  return (
    <div className="app">
      <Navbar navigate={navigate} currentPage={route.page} />
      <main className="main-content">{content}</main>
      <Footer />
    </div>
  );
}

// The top-level component. AuthProvider must wrap AppContent,
// otherwise useAuth() inside it would return null and crash.
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
