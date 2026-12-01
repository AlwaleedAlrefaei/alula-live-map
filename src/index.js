// ═══════════════════════════════════════════════════════════════
// index.js — ENTRY POINT
// The first JavaScript file that runs. It finds the empty
// <div id="root"> in public/index.html and puts our React app inside it.
// ═══════════════════════════════════════════════════════════════
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Create a React "root" attached to the <div id="root"> element
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render the whole app.
// StrictMode only adds extra checks during development (it runs effects
// twice to catch bugs). It has no effect on the production build.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
