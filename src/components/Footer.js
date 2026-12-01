// ═══════════════════════════════════════════════════════════════
// Footer.js — PAGE FOOTER (shown on every page)
// Static content only: no state, no props.
// ═══════════════════════════════════════════════════════════════
import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand"><span className="footer-logo">◆</span> ALULA LIVE MAP</div>
        <p className="footer-text">A React web app for discovering events and places in AlUla, Saudi Arabia.</p>
        {/* Team credit */}
        <p className="footer-text">Built by Team AlUla Live Map — Alwaleed, Fahad, and Saud</p>
        <p className="footer-text">King Abdulaziz University · Faculty of Computing &amp; Information Technology</p>
        <div className="footer-divider"></div>
        <p className="footer-copy">© 2026 AlUla Live Map. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
