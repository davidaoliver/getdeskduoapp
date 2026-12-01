import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, SectionList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { isToday, isYesterday } from "date-fns";
import { db } from "../../lib/firebase";
import { useAuth } from "../../lib/hooks/useAuth";
import { colors, fonts, spacing } from "../../lib/theme";
import type { AppNotification } from "../../lib/types";
import { EmptyState } from "../../components/ui";
import NotificationCard from "../../components/notifications/NotificationCard";

type Section = { title: string; data: AppNotification[] };

function bucketOf(n: AppNotification): "Today" | "Yesterday" | "Earlier" {
  const d = n.created_at.toDate();
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return "Earlier";
}

export default function NotificationsScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "notifications"),
      where("user_id", "==", user.uid),
      orderBy("created_at", "desc")
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setItems(
          snap.docs.map(
            (d) => ({ ...d.data(), notification_id: d.id } as AppNotification)
          )
        );
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, [user?.uid]);

  const sections: Section[] = useMemo(() => {
    const buckets: Record<string, AppNotification[]> = {
      Today: [],
      Yesterday: [],
      Earlier: [],
    };
    for (const n of items) buckets[bucketOf(n)].push(n);
    return [
      { title: "Today", data: buckets.Today },
      { title: "Yesterday", data: buckets.Yesterday },
      { title: "Earlier", data: buckets.Earlier },
    ].filter((s) => s.data.length > 0);
  }, [items]);

  const onPressNotification = async (n: AppNotification) => {
    if (!n.read_at) {
      await updateDoc(doc(db, "notifications", n.notification_id), {
        read_at: serverTimestamp(),
      }).catch(() => undefined);
    }
    if (n.data?.apt_id) {
      router.push("/(app)/home");
    }
  };

  if (loading) {
    return (
      <SafeAreaView edges={["top"]} style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <Text style={styles.title}>Notifications</Text>
      {items.length === 0 ? (
        <EmptyState
          icon={
            <Ionicons name="notifications-outline" size={56} color={colors.textMuted} />
          }
          title="You're all caught up"
          subtitle="Booking confirmations, reminders, and updates will appear here."
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.notification_id}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionHeader}>{section.title}</Text>
          )}
          renderItem={({ item }) => (
            <NotificationCard
              notification={item}
              onPress={() => onPressNotification(item)}
            />
          )}
          stickySectionHeadersEnabled={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: fonts.sizes["2xl"],
    fontWeight: fonts.weights.extrabold,
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing["2xl"],
  },
  sectionHeader: {
    fontSize: fonts.sizes.xs,
    fontWeight: fonts.weights.bold,
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
});
