// ═══════════════════════════════════════════════════════════════
// LoginPage.js — SIGN IN and REGISTER (one form, two modes)
// 1) Check the form in the browser (validate)
// 2) Call login() or register() from AuthContext (Firebase)
// 3) Go to the home page on success, or show the error
// ═══════════════════════════════════════════════════════════════
import React, { useState } from "react";
import { useAuth } from "../AuthContext";
import "./LoginPage.css";

function LoginPage({ navigate }) {
  const { login, register } = useAuth();
  // false = Sign In mode, true = Register mode
  const [isRegister, setIsRegister] = useState(false);
  // The three input values, kept together in one object
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  // error: message from Firebase (red box at the top)
  // errors: per-field messages from validate() (shown under each input)
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  // true while waiting for Firebase (disables the button)
  const [loading, setLoading] = useState(false);

  // ─── FORM VALIDATION (before contacting Firebase) ───
  // Returns true if there are no errors.
  const validate = () => {
    const e = {};
    if (isRegister && !form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email format";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ─── SUBMIT ───
  const handleSubmit = async () => {
    setError("");
    if (!validate()) return;
    setLoading(true);
    try {
      if (isRegister) {
        const res = await register(form.name, form.email, form.password);
        if (res.success) navigate("home");
        else setError(res.error);
      } else {
        const res = await login(form.email, form.password);
        if (res.success) navigate("home");
        else setError(res.error);
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  // Pressing Enter in any input submits the form
  const handleKeyDown = (e) => { if (e.key === "Enter") handleSubmit(); };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo">◆</span>
          <h1 className="auth-title">{isRegister ? "Create Account" : "Welcome Back"}</h1>
          <p className="auth-subtitle">{isRegister ? "Join AlUla Live Map" : "Sign in to your account"}</p>
        </div>
        {/* Firebase error message, only if there is one */}
        {error && <div className="auth-error">{error}</div>}
        {/* Name field only in Register mode.
            onChange copies the form object (...form) and updates one field. */}
        {isRegister && (
          <div className="field-group">
            <label className="field-label" htmlFor="name">Full Name</label>
            <input id="name" className={`auth-input ${errors.name ? "input-error" : ""}`}
              placeholder="Enter your name" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} onKeyDown={handleKeyDown} />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>
        )}
        <div className="field-group">
          <label className="field-label" htmlFor="email">Email</label>
          <input id="email" className={`auth-input ${errors.email ? "input-error" : ""}`}
            type="email" placeholder="you@example.com" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} onKeyDown={handleKeyDown} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="password">Password</label>
          <input id="password" className={`auth-input ${errors.password ? "input-error" : ""}`}
            type="password" placeholder="••••••••" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} onKeyDown={handleKeyDown} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>
        {/* Submit button text changes with mode and loading state */}
        <button className="auth-submit" onClick={handleSubmit} disabled={loading}>
          {loading ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}
        </button>
        {/* Switch between Sign In and Register (also clears errors) */}
        <p className="auth-switch">
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <span className="auth-switch-link" onClick={() => { setIsRegister(!isRegister); setError(""); setErrors({}); }}>
            {isRegister ? "Sign In" : "Register"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
