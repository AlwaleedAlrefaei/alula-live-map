// ═══════════════════════════════════════════════════════════════
// ProfilePage.js — THE USER'S PROFILE (protected page)
// Only reachable when logged in: App.js wraps it in <ProtectedRoute>.
// Shows the account email and lets the user change their display name.
// Reuses the form styles from LoginPage.css so both forms look the same.
// ═══════════════════════════════════════════════════════════════
import React, { useState } from "react";
import { useAuth } from "../AuthContext";
import "./LoginPage.css";

function ProfilePage() {
  const { user, updateName } = useAuth();
  // The name being typed, starting from the current one
  const [name, setName] = useState(user.name);
  // message: green "saved" note; error: red message from validation or Firebase
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  // true while waiting for Firebase (disables the button)
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setMessage("");
    setError("");
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setLoading(true);
    const res = await updateName(name.trim());
    if (res.success) setMessage("Your name has been updated.");
    else setError(res.error);
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo">◆</span>
          <h1 className="auth-title">Your Profile</h1>
          <p className="auth-subtitle">{user.email}</p>
        </div>
        {error && <div className="auth-error" role="alert">{error}</div>}
        {message && <p className="auth-switch" role="status">{message}</p>}
        <div className="field-group">
          <label className="field-label" htmlFor="profile-name">Display Name</label>
          <input id="profile-name" className={`auth-input ${error ? "input-error" : ""}`}
            value={name} onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSave(); }} />
        </div>
        <button className="auth-submit" onClick={handleSave} disabled={loading}>
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

export default ProfilePage;
