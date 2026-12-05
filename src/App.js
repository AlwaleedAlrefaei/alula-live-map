// ═══════════════════════════════════════════════════════════════
// App.js — THE APP SHELL ("the brain")
// - Wraps everything in providers so every component can reach shared state:
//   AuthProvider (who is logged in), EventsProvider (the event list the admin edits),
//   ToastProvider (pop-up messages), BookingsProvider (the user's bookings).
// - Maps each URL to a page with React Router, and keeps which events are saved.
// - Always renders: Navbar  →  the current page  →  Footer.
// ═══════════════════════════════════════════════════════════════
import React, { useState, useCallback } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation, useParams } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import { EventsProvider } from "./EventsContext";
import { BookingsProvider } from "./BookingsContext";
import { ToastProvider } from "./components/Toast";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import EventsPage from "./pages/EventsPage";
import PlacesPage from "./pages/PlacesPage";
import DetailPage from "./pages/DetailPage";
import LoginPage from "./pages/LoginPage";
import SavedPage from "./pages/SavedPage";
import ProfilePage from "./pages/ProfilePage";
import BookingsPage from "./pages/BookingsPage";
import AdminPage from "./pages/AdminPage";
import "./App.css";

// Page name → URL. Pages call navigate("detail", { id: 3 }) with a page name,
// so they don't need to know the URLs; only this table does.
const PAGE_PATHS = {
  home: "/",
  events: "/events",
  places: "/places",
  login: "/login",
  saved: "/saved",
  profile: "/profile",
  bookings: "/bookings",
  admin: "/admin",
};

// ─── PROTECTED ROUTE ───
// Shows the page only when someone is logged in; otherwise sends them to /login.
// "replace" swaps the history entry, so the Back button doesn't loop back here.
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

// ─── ADMIN ROUTE ───
// Like ProtectedRoute, but the user must also be an admin (see ADMIN_EMAILS in data.js).
// Logged-out visitors go to /login; normal users go back to the home page.
function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!user.isAdmin) return <Navigate to="/" replace />;
  return children;
}

// DetailPage expects params.id as a number; the URL gives it as text ("3").
function DetailRoute(props) {
  const { id } = useParams();
  return <DetailPage {...props} params={{ id: Number(id) }} />;
}

function AppContent() {
  // ─── STATE ───
  // savedIds: a Set of event ids the user has saved (hearted).
  // Stored in memory only, so it resets when the page is refreshed.
  const [savedIds, setSavedIds] = useState(new Set());

  // loading is true while Firebase is still checking if the user is logged in
  const { loading } = useAuth();

  // ─── NAVIGATION ───
  // Passed down to every page/component so they can switch pages,
  // e.g. navigate("detail", { id: 3 }). Also scrolls back to the top.
  // useCallback keeps the same function between renders.
  const goTo = useNavigate();
  const navigate = useCallback((page, params = {}) => {
    goTo(page === "detail" ? `/events/${params.id}` : PAGE_PATHS[page] || "/");
    window.scrollTo(0, 0);
  }, [goTo]);

  // The Navbar highlights the link whose URL matches the current one
  const { pathname } = useLocation();
  const currentPage = Object.keys(PAGE_PATHS).find((page) => PAGE_PATHS[page] === pathname);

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
  // Each URL shows one page; each page receives the functions/data it needs as props.
  // Any unknown URL falls back to the HomePage.
  const pageProps = { navigate, savedIds, toggleSave };
  const content = (
    <Routes>
      <Route path="/" element={<HomePage {...pageProps} />} />
      <Route path="/events" element={<EventsPage {...pageProps} />} />
      <Route path="/events/:id" element={<DetailRoute {...pageProps} />} />
      <Route path="/places" element={<PlacesPage {...pageProps} />} />
      <Route path="/login" element={<LoginPage navigate={navigate} />} />
      <Route path="/saved" element={<ProtectedRoute><SavedPage {...pageProps} /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/bookings" element={<ProtectedRoute><BookingsPage navigate={navigate} /></ProtectedRoute>} />
      <Route path="/admin" element={<AdminRoute><AdminPage navigate={navigate} /></AdminRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );

  // ─── LAYOUT ───
  // Same layout on every page: navbar on top, page in the middle, footer at the bottom.
  return (
    <div className="app">
      <Navbar navigate={navigate} currentPage={currentPage} />
      <main className="main-content">{content}</main>
      <Footer />
    </div>
  );
}

// The top-level component. The providers must wrap AppContent,
// otherwise useAuth(), useEvents()... inside it would return null and crash.
// Order matters: BookingsProvider uses both the user and the events, so it goes inside them.
function App() {
  return (
    <AuthProvider>
      <EventsProvider>
        <ToastProvider>
          <BookingsProvider>
            <AppContent />
          </BookingsProvider>
        </ToastProvider>
      </EventsProvider>
    </AuthProvider>
  );
}

export default App;
