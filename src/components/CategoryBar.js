// ═══════════════════════════════════════════════════════════════
// CategoryBar.js — CATEGORY FILTER BUTTONS (Home and Events pages)
// A "controlled component": it has no state of its own. The parent page
// tells it which category is selected and what to do when one is clicked.
// ═══════════════════════════════════════════════════════════════
import React from "react";
import { CATEGORIES } from "../data";
import "./CategoryBar.css";

// Props: selected = current category key, onChange = function to call with the new key
function CategoryBar({ selected, onChange }) {
  return (
    <div className="category-bar">
      {/* One button per item in CATEGORIES (data.js). key helps React track each button.
          The selected one gets the "cat-btn-active" class. */}
      {CATEGORIES.map((c) => (
        <button key={c.key} className={`cat-btn ${selected === c.key ? "cat-btn-active" : ""}`}
          onClick={() => onChange(c.key)}>
          <span className="cat-icon">{c.icon}</span> {c.label}
        </button>
      ))}
    </div>
  );
}

export default CategoryBar;
