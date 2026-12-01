import { Stack } from "expo-router";
import { colors, fonts } from "../../../lib/theme";

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { fontWeight: fonts.weights.bold, color: colors.text },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Admin" }} />
      <Stack.Screen name="dashboard" options={{ title: "Dashboard" }} />
      <Stack.Screen name="schedule" options={{ title: "Schedule" }} />
      <Stack.Screen name="services" options={{ title: "Services" }} />
      <Stack.Screen name="staff" options={{ title: "Staff" }} />
      <Stack.Screen name="salon-hours" options={{ title: "Salon Hours" }} />
      <Stack.Screen name="shop-settings" options={{ title: "Shop Settings" }} />
    </Stack>
  );
}
