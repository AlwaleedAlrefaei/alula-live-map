// ═══════════════════════════════════════════════════════════════
// Toast.js — SMALL POP-UP MESSAGE at the bottom of the screen
// e.g. "Booked Maraya Concert Night · View bookings" or "Booking cancelled · Undo".
// Any component can call: const showToast = useToast();
//   showToast("Message", { label: "Undo", onClick: () => ... })
// It hides itself after 5 seconds.
// ═══════════════════════════════════════════════════════════════
import React, { createContext, useContext, useEffect, useState } from "react";
import "./Toast.css";

const ToastContext = createContext(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }) {
  // null = nothing shown; otherwise { message, action, key }
  const [toast, setToast] = useState(null);

  const showToast = (message, action = null) => setToast({ message, action, key: Date.now() });

  // Hide after 5 s. "toast" changes for every new message, which restarts the timer.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* role="status" makes screen readers announce the message */}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.key}>
            <span>{toast.message}</span>
            {toast.action && (
              <button className="toast-action"
                onClick={() => { toast.action.onClick(); setToast(null); }}>
                {toast.action.label}
              </button>
            )}
            <button className="toast-close" onClick={() => setToast(null)} aria-label="Dismiss">✕</button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
