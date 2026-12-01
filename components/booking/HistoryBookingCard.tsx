import { StyleSheet, Text, View } from "react-native";
import { format } from "date-fns";
import { Avatar } from "../ui";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";
import type { Appointment, AppointmentStatus, Barber } from "../../lib/types";

type Props = {
  appointment: Appointment;
  barber?: Barber;
};

const statusLabel: Record<AppointmentStatus, string> = {
  booked: "Upcoming",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No-show",
};

function statusColor(status: AppointmentStatus) {
  switch (status) {
    case "completed":
      return { bg: colors.successSoft, fg: colors.success };
    case "cancelled":
      return { bg: colors.borderLight, fg: colors.textMuted };
    case "no_show":
      return { bg: colors.errorSoft, fg: colors.error };
    default:
      return { bg: colors.primarySoft, fg: colors.primary };
  }
}

export default function HistoryBookingCard({ appointment, barber }: Props) {
  const start = appointment.start_time.toDate();
  const dateLabel = format(start, "EEE, MMM d · HH:mm");
  const c = statusColor(appointment.status);

  return (
    <View style={styles.card}>
      <Avatar uri={barber?.photo_url} name={barber?.display_name} size="md" />
      <View style={styles.middle}>
        <Text style={styles.name} numberOfLines={1}>
          {barber?.display_name || "Your barber"}
        </Text>
        <Text style={styles.date}>{dateLabel}</Text>
      </View>
      <View style={[styles.badge, { backgroundColor: c.bg }]}>
        <Text style={[styles.badgeText, { color: c.fg }]}>
          {statusLabel[appointment.status]}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.cardSurface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  middle: {
    flex: 1,
  },
  name: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.text,
  },
  date: {
    fontSize: fonts.sizes.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.pill,
  },
  badgeText: {
    fontSize: fonts.sizes.xs,
    fontWeight: fonts.weights.semibold,
  },
});
