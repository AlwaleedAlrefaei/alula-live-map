// ═══════════════════════════════════════════════════════════════
// AuthContext.js — LOGIN STATE SHARED WITH THE WHOLE APP
// Uses React Context so any component can call useAuth() to get:
//   user, loading, login(), register(), logout(), updateName()
// without passing them down as props through every level.
// user.isAdmin is true for the emails listed in ADMIN_EMAILS (data.js).
// ═══════════════════════════════════════════════════════════════
import { createContext, useContext, useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { auth } from "./firebase";
import { ADMIN_EMAILS } from "./data";

// Is this email one of the admin accounts? (case does not matter)
const isAdminEmail = (email) => ADMIN_EMAILS.includes((email || "").toLowerCase());

// The Context object (starts empty; AuthProvider fills it)
const AuthContext = createContext(null);

// Custom hook: components call useAuth() instead of useContext(AuthContext)
export function useAuth() {
  return useContext(AuthContext);
}

// Wraps the app (see App.js) and provides the login state to everything inside it
export function AuthProvider({ children }) {
  // user: null when logged out, or { uid, email, name, isAdmin } when logged in
  const [user, setUser] = useState(null);
  // loading: true until Firebase tells us whether someone is logged in
  const [loading, setLoading] = useState(true);

  // ─── LISTEN TO FIREBASE ───
  // Runs once (empty [] dependency array). Firebase calls our function on page
  // load and every time someone logs in or out. Returning "unsubscribe"
  // stops listening if this component is ever removed.
  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Logged in: keep only the fields we need.
        // If there is no display name, use the part of the email before "@".
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || firebaseUser.email.split("@")[0],
          isAdmin: isAdminEmail(firebaseUser.email),
        });
      } else {
        // Logged out
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // ─── LOGIN ───
  // Returns { success: true } or { success: false, error: "message" }.
  // Firebase error codes are turned into friendly messages for the user.
  const login = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (error) {
      let message = "Login failed. Please try again.";
      if (error.code === "auth/user-not-found" || error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
        message = "Invalid email or password.";
      } else if (error.code === "auth/too-many-requests") {
        message = "Too many attempts. Please try again later.";
      }
      return { success: false, error: message };
    }
  };

  // ─── REGISTER ───
  // 1) Create the account in Firebase, 2) save the user's name on it,
  // 3) update our local user state so the Navbar shows the name right away.
  const register = async (name, email, password) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
      // Update local state with the name
      setUser({
        uid: result.user.uid,
        email: result.user.email,
        name: name,
        isAdmin: isAdminEmail(result.user.email),
      });
      return { success: true };
    } catch (error) {
      let message = "Registration failed. Please try again.";
      if (error.code === "auth/email-already-in-use") {
        message = "This email is already registered.";
      } else if (error.code === "auth/weak-password") {
        message = "Password must be at least 6 characters.";
      } else if (error.code === "auth/invalid-email") {
        message = "Invalid email address.";
      }
      return { success: false, error: message };
    }
  };

  // ─── LOGOUT ───
  // Firebase signs the user out; onAuthStateChanged above then sets user to null.
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // ─── UPDATE DISPLAY NAME (Profile page) ───
  // Saves the new name in Firebase, then updates our local user so the
  // Navbar greeting changes right away. Same { success, error } shape as login().
  const updateName = async (name) => {
    try {
      await updateProfile(auth.currentUser, { displayName: name });
      setUser((prev) => ({ ...prev, name }));
      return { success: true };
    } catch (error) {
      console.error("Update name error:", error);
      return { success: false, error: "Could not update your name. Please try again." };
    }
  };

  // Make these values available to every component inside <AuthProvider>
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateName }}>
      {children}
    </AuthContext.Provider>
  );
}
