import { useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";
import TimePickerSheet from "./TimePickerSheet";

export type DayShift = { open: string; close: string } | null;

export type Schedule = Record<number, DayShift>; // 0=Sun, 6=Sat

type Props = {
  value: Schedule;
  onChange: (next: Schedule) => void;
};

const DAYS = [
  { idx: 1, name: "Mon" },
  { idx: 2, name: "Tue" },
  { idx: 3, name: "Wed" },
  { idx: 4, name: "Thu" },
  { idx: 5, name: "Fri" },
  { idx: 6, name: "Sat" },
  { idx: 0, name: "Sun" },
];

export default function AvailabilityEditor({ value, onChange }: Props) {
  const [picker, setPicker] = useState<{
    day: number;
    field: "open" | "close";
    initial: string;
  } | null>(null);

  const setShift = (day: number, patch: Partial<NonNullable<DayShift>>) => {
    const current = value[day] ?? { open: "09:00", close: "17:00" };
    const next = { ...current, ...patch };
    onChange({ ...value, [day]: next });
  };

  const toggle = (day: number, on: boolean) => {
    onChange({
      ...value,
      [day]: on ? { open: "09:00", close: "17:00" } : null,
    });
  };

  return (
    <View>
      {DAYS.map(({ idx, name }) => {
        const shift = value[idx] ?? null;
        const enabled = shift !== null;
        return (
          <View key={idx} style={styles.row}>
            <Text style={styles.day}>{name}</Text>
            <Switch
              value={enabled}
              onValueChange={(on) => toggle(idx, on)}
              trackColor={{ true: colors.primary, false: colors.borderLight }}
              thumbColor={colors.white}
            />
            {enabled ? (
              <View style={styles.timeRow}>
                <Pressable
                  style={styles.timePill}
                  onPress={() =>
                    setPicker({ day: idx, field: "open", initial: shift!.open })
                  }
                >
                  <Text style={styles.timeText}>{shift!.open}</Text>
                </Pressable>
                <Text style={styles.dash}>–</Text>
                <Pressable
                  style={styles.timePill}
                  onPress={() =>
                    setPicker({ day: idx, field: "close", initial: shift!.close })
                  }
                >
                  <Text style={styles.timeText}>{shift!.close}</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.timeRow}>
                <Text style={styles.closed}>Closed</Text>
              </View>
            )}
          </View>
        );
      })}
      <TimePickerSheet
        visible={picker !== null}
        initialValue={picker?.initial ?? "09:00"}
        title={`Set ${picker?.field === "open" ? "start" : "end"} time`}
        onClose={() => setPicker(null)}
        onConfirm={(v) => {
          if (picker) setShift(picker.day, { [picker.field]: v });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  day: {
    width: 44,
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.text,
  },
  timeRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    justifyContent: "flex-end",
  },
  timePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    backgroundColor: colors.primarySoft,
    borderRadius: borderRadius.md,
  },
  timeText: {
    fontSize: fonts.sizes.sm,
    fontWeight: fonts.weights.semibold,
    color: colors.primary,
  },
  dash: {
    color: colors.textMuted,
  },
  closed: {
    fontSize: fonts.sizes.sm,
    color: colors.textMuted,
    fontStyle: "italic",
  },
});
