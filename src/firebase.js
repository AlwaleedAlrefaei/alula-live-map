// ═══════════════════════════════════════════════════════════════
// firebase.js — FIREBASE CONNECTION
// Connects the app to our Firebase project (al-ula-c5b2f, set in .env).
// We only use Firebase Authentication (email + password accounts).
// ═══════════════════════════════════════════════════════════════
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Project settings come from the .env file (git-ignored), so keys are never committed.
// Copy .env.example to .env and fill in the values from:
// Firebase Console → Project Settings → Your Apps. Restart "npm start" after editing .env.
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID
};

// Start Firebase, then get the Auth service.
// "auth" is imported by AuthContext.js for every login/register/logout call.
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;
