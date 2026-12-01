import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { format } from "date-fns";
import { Avatar } from "../ui";
import { colors, fonts, borderRadius, spacing, shadows } from "../../lib/theme";
import type { Appointment, Barber } from "../../lib/types";

type Props = {
  appointment: Appointment;
  barber?: Barber;
  highlighted?: boolean;
  onPress?: () => void;
};

export default function UpcomingBookingCard({
  appointment,
  barber,
  highlighted = false,
  onPress,
}: Props) {
  const start = appointment.start_time.toDate();
  const dateLabel = format(start, "EEE, MMM d");
  const timeLabel = format(start, "HH:mm");
  const barberName = barber?.display_name || "Your barber";

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        highlighted && styles.cardHighlighted,
      ]}
    >
      <Avatar
        uri={barber?.photo_url}
        name={barberName}
        size="md"
        style={highlighted ? styles.avatarOnHighlight : undefined}
      />
      <View style={styles.middle}>
        <Text
          style={[styles.name, highlighted && styles.textOnHighlight]}
          numberOfLines={1}
        >
          {barberName}
        </Text>
        <View style={styles.dateRow}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={highlighted ? colors.white : colors.primary}
          />
          <Text
            style={[styles.dateText, highlighted && styles.textOnHighlight]}
          >
            {dateLabel} · {timeLabel}
          </Text>
        </View>
      </View>
      <Ionicons
        name="chevron-forward"
        size={22}
        color={highlighted ? colors.white : colors.textMuted}
      />
    </Pressable>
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
    ...shadows.sm,
  },
  cardHighlighted: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    ...shadows.md,
  },
  avatarOnHighlight: {
    borderWidth: 2,
    borderColor: colors.white,
  },
  middle: {
    flex: 1,
  },
  name: {
    fontSize: fonts.sizes.lg,
    fontWeight: fonts.weights.bold,
    color: colors.text,
  },
  textOnHighlight: {
    color: colors.white,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  dateText: {
    fontSize: fonts.sizes.sm,
    color: colors.textSecondary,
    fontWeight: fonts.weights.medium,
  },
});
