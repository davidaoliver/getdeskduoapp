import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";

type Props = {
  dayName: string;
  open: string | null; // "HH:MM" or null = closed
  close: string | null;
  onPressOpen: () => void;
  onPressClose: () => void;
  onClear: () => void;
};

export default function DayHoursRow({
  dayName,
  open,
  close,
  onPressOpen,
  onPressClose,
  onClear,
}: Props) {
  const closed = !open || !close;
  return (
    <View style={styles.row}>
      <View style={[styles.dayPill, !closed && styles.dayPillActive]}>
        <Text style={[styles.dayName, !closed && styles.dayNameActive]}>
          {dayName}
        </Text>
      </View>
      <Pressable style={styles.timePill} onPress={onPressOpen}>
        <Text style={styles.timeText}>{open ?? "—"}</Text>
      </Pressable>
      <Text style={styles.dash}>—</Text>
      <Pressable style={styles.timePill} onPress={onPressClose}>
        <Text style={styles.timeText}>{close ?? "—"}</Text>
      </Pressable>
      <Pressable hitSlop={8} onPress={onClear} style={styles.trash}>
        <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  dayPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: borderRadius.md,
    backgroundColor: colors.borderLight,
    minWidth: 110,
    alignItems: "center",
  },
  dayPillActive: {
    backgroundColor: colors.primary,
  },
  dayName: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.textMuted,
  },
  dayNameActive: {
    color: colors.white,
  },
  timePill: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: colors.primarySoft,
    borderRadius: borderRadius.md,
    alignItems: "center",
  },
  timeText: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.primary,
  },
  dash: {
    color: colors.textMuted,
  },
  trash: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
