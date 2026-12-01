import { useEffect } from "react";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { router } from "expo-router";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "./useAuth";

// Foreground behavior: show banner + sound + badge.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function ensureAndroidChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync("default", {
    name: "Default",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#2563eb",
  });
}

async function getExpoPushToken(): Promise<string | null> {
  if (Platform.OS === "web") return null;

  const perm = await Notifications.getPermissionsAsync();
  let granted = perm.granted;
  if (!granted && perm.canAskAgain) {
    const req = await Notifications.requestPermissionsAsync();
    granted = req.granted;
  }
  if (!granted) return null;

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    (Constants as { easConfig?: { projectId?: string } })?.easConfig?.projectId;

  try {
    const token = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined
    );
    return token.data;
  } catch (err) {
    console.warn(
      "[usePushNotifications] getExpoPushTokenAsync failed — set EAS projectId via `eas init`:",
      (err as Error).message
    );
    return null;
  }
}

/**
 * On sign-in, request push permission, fetch the Expo push token, and persist
 * it on `users/{uid}.expo_push_token`. Also wires foreground tap-to-open
 * navigation: tapping a notification with `data.apt_id` jumps to the home
 * (bookings) tab where the user can find their appointment.
 */
export function usePushNotifications() {
  const { user } = useAuth();

  // Token registration — runs whenever the signed-in user changes
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      await ensureAndroidChannel();
      const token = await getExpoPushToken();
      if (cancelled || !token) return;
      try {
        await updateDoc(doc(db, "users", user.uid), {
          expo_push_token: token,
          expo_push_token_updated_at: serverTimestamp(),
        });
      } catch (err) {
        console.warn("[usePushNotifications] persist token failed:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  // Tap-to-open: when the user taps a notification (cold-start or background)
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;
        if (data?.apt_id) {
          router.push("/(app)/home");
        }
      }
    );
    return () => sub.remove();
  }, []);
}
