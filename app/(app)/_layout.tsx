import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../lib/hooks/useAuth";
import { colors, fonts } from "../../lib/theme";
import { TabBarIcon } from "../../components/ui";

export default function AppLayout() {
  const { role } = useAuth();
  const isAdmin = role === "admin" || role === "super_admin";
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderLight,
          height: 64 + insets.bottom,
          paddingTop: 6,
          paddingBottom: 8 + insets.bottom,
        },
        tabBarLabelStyle: {
          fontSize: fonts.sizes.xs,
          fontWeight: fonts.weights.medium,
        },
        headerShown: false,
        headerStyle: { backgroundColor: colors.background },
        headerTitleStyle: { fontWeight: fonts.weights.bold, color: colors.text },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Bookings",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name="calendar-outline"
              activeName="calendar"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="book"
        options={{
          title: "Book",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name="home-outline"
              activeName="home"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: "Notifications",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name="notifications-outline"
              activeName="notifications"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name="person-outline"
              activeName="person"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: "Admin",
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name="briefcase-outline"
              activeName="briefcase"
              color={color}
              focused={focused}
            />
          ),
          href: isAdmin ? "/(app)/admin" : null,
        }}
      />
    </Tabs>
  );
}
