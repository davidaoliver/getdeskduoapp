import { useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { BottomSheet, Button } from "../ui";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";

type Props = {
  visible: boolean;
  initialValue: string; // "HH:MM"
  title?: string;
  onClose: () => void;
  onConfirm: (value: string) => void;
};

function clamp(n: number, min: number, max: number) {
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export default function TimePickerSheet({
  visible,
  initialValue,
  title = "Select Time",
  onClose,
  onConfirm,
}: Props) {
  const [hour, setHour] = useState("0");
  const [minute, setMinute] = useState("0");

  useEffect(() => {
    if (visible) {
      const [h = "0", m = "0"] = initialValue.split(":");
      setHour(String(parseInt(h, 10) || 0));
      setMinute(String(parseInt(m, 10) || 0));
    }
  }, [visible, initialValue]);

  const handleConfirm = () => {
    const h = clamp(parseInt(hour, 10), 0, 23);
    const m = clamp(parseInt(minute, 10), 0, 59);
    onConfirm(`${pad(h)}:${pad(m)}`);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={styles.label}>Hour</Text>
          <TextInput
            value={hour}
            onChangeText={(v) => setHour(v.replace(/[^0-9]/g, "").slice(0, 2))}
            keyboardType="number-pad"
            maxLength={2}
            style={styles.input}
            selectTextOnFocus
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Minute</Text>
          <TextInput
            value={minute}
            onChangeText={(v) => setMinute(v.replace(/[^0-9]/g, "").slice(0, 2))}
            keyboardType="number-pad"
            maxLength={2}
            style={styles.input}
            selectTextOnFocus
          />
        </View>
      </View>
      <Button
        label="Confirm"
        size="lg"
        onPress={handleConfirm}
        containerStyle={{ marginTop: spacing.lg }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  field: {
    flex: 1,
  },
  label: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.medium,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: fonts.sizes["2xl"],
    fontWeight: fonts.weights.bold,
    color: colors.text,
    textAlign: "center",
  },
});
