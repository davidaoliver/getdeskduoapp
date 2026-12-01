import { Platform } from "react-native";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  PhoneAuthProvider,
  linkWithCredential,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  connectAuthEmulator,
  type Auth,
  type User,
  type ConfirmationResult,
} from "firebase/auth";
// @ts-expect-error — runtime export missing from v12 type defs but still ships
import { getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyCn5YbUnhjrYRk7L5V8Tfh2WfDR4MD1yOc",
  authDomain: "deskduo-c3982.firebaseapp.com",
  projectId: "deskduo-c3982",
  storageBucket: "deskduo-c3982.firebasestorage.app",
  messagingSenderId: "597628002604",
  appId: "1:597628002604:web:67952b104ea7912c850c89",
  measurementId: "G-LLVGWF8K54",
};

const app = initializeApp(firebaseConfig);

// On native, persist auth state to AsyncStorage so users stay signed in
// across app restarts. On web, getAuth uses IndexedDB by default.
export const auth: Auth =
  Platform.OS === "web"
    ? getAuth(app)
    : initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });

export const db = getFirestore(app);
export const functions = getFunctions(app);

// Preview mode: connect to local Firebase Emulator and auto-sign-in as the
// seeded admin user so admin screens render without a login interaction.
// Set EXPO_PUBLIC_PREVIEW=1 when running `expo start --web` for the mockup
// pipeline. Real builds never hit this path because the env var is unset.
if (process.env.EXPO_PUBLIC_PREVIEW === "1" && Platform.OS === "web") {
  try {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    console.log("[firebase] connected to local emulators (preview mode)");

    // Fire-and-forget: sign in once the page loads. The AuthProvider's
    // onAuthStateChanged listener picks up the signed-in user and resolves
    // useAuth() for the admin screens.
    signInWithEmailAndPassword(auth, "preview-admin@deskduo.local", "preview-password-123")
      .then(() => console.log("[firebase] preview admin signed in"))
      .catch((err) => console.warn("[firebase] preview auto-sign-in failed:", err));
  } catch (err) {
    console.warn("[firebase] emulator connect failed:", err);
  }
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signUpWithEmail(email: string, password: string) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function signOut() {
  return firebaseSignOut(auth);
}

export {
  onAuthStateChanged,
  PhoneAuthProvider,
  linkWithCredential,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  type User,
  type ConfirmationResult,
};
