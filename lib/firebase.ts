import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup as fbSignInWithPopup, signOut as fbSignOut, onAuthStateChanged as fbOnAuthStateChanged, User, Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyD3rzIwe8qVmia6HDjTCRp2YGUbWGrPY6Q",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "lenden-30fc4.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "lenden-30fc4",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "lenden-30fc4.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "38964137085",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:38964137085:web:3379f1eb65e70cd82eb514"
};

let app: FirebaseApp | undefined;
let auth: Auth | null = null;
let googleProvider: GoogleAuthProvider | null = null;

try {
  if (firebaseConfig.apiKey) {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
  }
} catch (e) {
  console.warn("Firebase not initialized", e);
}

// Safe wrappers
const onAuthStateChanged = (authInstance: Auth | null, observer: (user: User | null) => void) => {
  if (!authInstance) {
    // If no Firebase config, immediately resolve with null (or we could read sessionStorage)
    observer(null);
    return () => {}; // unsubscribe function
  }
  return fbOnAuthStateChanged(authInstance, observer);
};

const signInWithPopup = async (authInstance: Auth | null, provider: GoogleAuthProvider | null) => {
  if (!authInstance || !provider) {
    const error: any = new Error("Firebase not configured");
    error.code = 'auth/invalid-api-key';
    throw error;
  }
  return fbSignInWithPopup(authInstance, provider);
};

const firebaseSignOut = async (authInstance: Auth | null) => {
  if (authInstance) {
    return fbSignOut(authInstance);
  }
}

export { app, auth, googleProvider, signInWithPopup, firebaseSignOut, onAuthStateChanged };
export type { User };
