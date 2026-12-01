// ═══════════════════════════════════════════════════════════════
// Navbar.js — TOP NAVIGATION BAR (shown on every page)
// Shows different links depending on whether the user is logged in.
// On small screens (under 768px) the links collapse into a hamburger menu.
// ═══════════════════════════════════════════════════════════════
import React, { useState } from "react";
import { useAuth } from "../AuthContext";
import "./Navbar.css";

// Props: navigate() to change page, currentPage to highlight the active link
function Navbar({ navigate, currentPage }) {
  // user is null when logged out
  const { user, logout } = useAuth();
  // Is the mobile hamburger menu open?
  const [menuOpen, setMenuOpen] = useState(false);

  // Log out with Firebase, then go back to the home page
  const handleLogout = async () => {
    await logout();
    navigate("home");
  };

  // Change page and close the mobile menu
  const navTo = (page) => {
    navigate(page);
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo: clicking it goes home */}
        <div className="navbar-brand" onClick={() => navTo("home")}>
          <span className="navbar-logo">◆</span>
          <span className="navbar-title">ALULA LIVE MAP</span>
        </div>
        {/* Hamburger button (only visible on small screens, see Navbar.css) */}
        <button
          className={`hamburger ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>
        {/* Links. The "active" class highlights the current page */}
        <div className={`navbar-links ${menuOpen ? "navbar-links-open" : ""}`}>
          <span className={`nav-link ${currentPage === "home" ? "active" : ""}`} onClick={() => navTo("home")}>Map</span>
          <span className={`nav-link ${currentPage === "events" ? "active" : ""}`} onClick={() => navTo("events")}>Events</span>
          <span className={`nav-link ${currentPage === "places" ? "active" : ""}`} onClick={() => navTo("places")}>Places</span>
          {/* Logged in → Saved, greeting, Logout. Logged out → Sign In */}
          {user ? (
            <>
              <span className={`nav-link ${currentPage === "saved" ? "active" : ""}`} onClick={() => navTo("saved")}>Saved</span>
              <span className={`nav-link ${currentPage === "profile" ? "active" : ""}`} onClick={() => navTo("profile")}>Profile</span>
              <span className="nav-user">Hi, {user.name}</span>
              <button className="nav-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <button className="nav-btn" onClick={() => navTo("login")}>Sign In</button>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
