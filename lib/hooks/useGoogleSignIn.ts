import { useEffect, useState, useCallback } from "react";
import { Platform } from "react-native";
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "../firebase";
import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

type SignInResult = { ok: true } | { ok: false; error: string };

const webProvider = new GoogleAuthProvider();

export function useGoogleSignIn() {
  const [isReady, setIsReady] = useState(Platform.OS === "web");

  useEffect(() => {
    if (Platform.OS === "web") return;
    if (!WEB_CLIENT_ID) return;
    GoogleSignin.configure({ webClientId: WEB_CLIENT_ID });
    setIsReady(true);
  }, []);

  const signIn = useCallback(async (): Promise<SignInResult> => {
    try {
      if (Platform.OS === "web") {
        if (!WEB_CLIENT_ID) {
          return {
            ok: false,
            error: "Missing EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.",
          };
        }
        await signInWithPopup(auth, webProvider);
        return { ok: true };
      }

      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      const idToken =
        (response as any)?.data?.idToken ?? (response as any)?.idToken;
      if (!idToken) {
        return { ok: false, error: "Google sign-in returned no ID token." };
      }
      const credential = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(auth, credential);
      return { ok: true };
    } catch (err: any) {
      if (err?.code === statusCodes.SIGN_IN_CANCELLED) {
        return { ok: false, error: "cancelled" };
      }
      return { ok: false, error: err?.message || "Google sign-in failed." };
    }
  }, []);

  return { signIn, isReady };
}
