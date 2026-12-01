import { Slot } from "expo-router";
import { AuthProvider } from "../lib/hooks/useAuth";
import { usePushNotifications } from "../lib/hooks/usePushNotifications";

function PushBootstrap() {
  usePushNotifications();
  return null;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <PushBootstrap />
      <Slot />
    </AuthProvider>
  );
}
