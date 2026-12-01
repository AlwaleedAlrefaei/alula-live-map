// ═══════════════════════════════════════════════════════════════
// index.js — ENTRY POINT
// The first JavaScript file that runs. It finds the empty
// <div id="root"> in public/index.html and puts our React app inside it.
// ═══════════════════════════════════════════════════════════════
import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';

// Create a React "root" attached to the <div id="root"> element
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render the whole app.
// HashRouter keeps the page in the URL after a "#" (e.g. /#/events/3).
// We use it instead of BrowserRouter because GitHub Pages can't send
// every URL to index.html, so a refresh on /events would give a 404.
// StrictMode only adds extra checks during development (it runs effects
// twice to catch bugs). It has no effect on the production build.
root.render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
