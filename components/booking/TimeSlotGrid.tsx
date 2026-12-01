import { Pressable, StyleSheet, Text, View } from "react-native";
import { format } from "date-fns";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";

export type TimeSlotItem = {
  start_time: string; // ISO
  barber_id: string;
  barber_name?: string;
};

type Props = {
  slots: TimeSlotItem[];
  selectedStart: string | null;
  onSelect: (slot: TimeSlotItem) => void;
  showBarberName?: boolean;
};

export default function TimeSlotGrid({
  slots,
  selectedStart,
  onSelect,
  showBarberName = false,
}: Props) {
  return (
    <View style={styles.grid}>
      {slots.map((slot) => {
        const selected = slot.start_time === selectedStart;
        return (
          <Pressable
            key={`${slot.start_time}-${slot.barber_id}`}
            onPress={() => onSelect(slot)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.time, selected && styles.timeSelected]}>
              {format(new Date(slot.start_time), "HH:mm")}
            </Text>
            {showBarberName && slot.barber_name && (
              <Text style={[styles.barber, selected && styles.barberSelected]}>
                {slot.barber_name}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    flexBasis: "31%",
    flexGrow: 1,
    backgroundColor: colors.cardSurface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingVertical: 12,
    alignItems: "center",
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  time: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.text,
  },
  timeSelected: {
    color: colors.white,
  },
  barber: {
    fontSize: fonts.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  barberSelected: {
    color: colors.white,
  },
});
