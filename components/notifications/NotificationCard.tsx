import { Ionicons } from "@expo/vector-icons";
import { formatDistanceToNow } from "date-fns";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";
import type { AppNotification, NotificationType } from "../../lib/types";

type Props = {
  notification: AppNotification;
  onPress?: () => void;
};

const ICONS: Record<
  NotificationType,
  { name: React.ComponentProps<typeof Ionicons>["name"]; tint: "primary" | "success" | "error" | "warning" }
> = {
  booking_confirmed: { name: "checkmark-circle", tint: "success" },
  booking_reminder: { name: "alarm", tint: "primary" },
  booking_cancelled: { name: "close-circle", tint: "error" },
  booking_rescheduled: { name: "swap-horizontal", tint: "warning" },
  barber_new_booking: { name: "calendar", tint: "primary" },
  barber_cancellation: { name: "close-circle", tint: "error" },
  barber_reschedule: { name: "swap-horizontal", tint: "warning" },
};

const TINT_COLORS = {
  primary: { bg: colors.primarySoft, fg: colors.primary },
  success: { bg: colors.successSoft, fg: colors.success },
  error: { bg: colors.errorSoft, fg: colors.error },
  warning: { bg: colors.warningSoft, fg: colors.warning },
} as const;

export default function NotificationCard({ notification, onPress }: Props) {
  const meta = ICONS[notification.type] ?? ICONS.booking_confirmed;
  const { bg, fg } = TINT_COLORS[meta.tint];
  const unread = !notification.read_at;
  const age = formatDistanceToNow(notification.created_at.toDate(), {
    addSuffix: true,
  });

  return (
    <Pressable onPress={onPress} style={[styles.card, unread && styles.cardUnread]}>
      <View style={[styles.icon, { backgroundColor: bg }]}>
        <Ionicons name={meta.name} size={22} color={fg} />
      </View>
      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text style={styles.title} numberOfLines={1}>
            {notification.title}
          </Text>
          {unread && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.message} numberOfLines={2}>
          {notification.body}
        </Text>
        <Text style={styles.age}>{age}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.cardSurface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardUnread: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    flex: 1,
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.bold,
    color: colors.text,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  message: {
    fontSize: fonts.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  age: {
    fontSize: fonts.sizes.xs,
    color: colors.textMuted,
    marginTop: 6,
  },
});
