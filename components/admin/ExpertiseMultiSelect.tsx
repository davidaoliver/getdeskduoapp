import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BottomSheet, Button, Chip } from "../ui";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";
import type { Service } from "../../lib/types";

type Props = {
  services: Service[];
  value: string[];
  onChange: (next: string[]) => void;
  label?: string;
};

export default function ExpertiseMultiSelect({
  services,
  value,
  onChange,
  label = "Expertise",
}: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>(value);

  const openSheet = () => {
    setDraft(value);
    setOpen(true);
  };

  const toggle = (id: string) => {
    setDraft((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const confirm = () => {
    onChange(draft);
    setOpen(false);
  };

  const selectedNames = services
    .filter((s) => value.includes(s.service_id))
    .map((s) => s.name);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Pressable style={styles.field} onPress={openSheet}>
        <Text style={[styles.value, value.length === 0 && styles.placeholder]}>
          {value.length === 0
            ? "Select services this barber offers"
            : selectedNames.join(", ")}
        </Text>
        <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
      </Pressable>

      {value.length > 0 && (
        <View style={styles.chipRow}>
          {selectedNames.map((name) => (
            <Chip key={name} label={name} variant="outlined" />
          ))}
        </View>
      )}

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Pick expertise">
        <ScrollView style={{ maxHeight: 360 }}>
          {services.length === 0 && (
            <Text style={styles.empty}>
              No services yet. Add services in the Services admin first.
            </Text>
          )}
          {services.map((svc) => {
            const selected = draft.includes(svc.service_id);
            return (
              <Pressable
                key={svc.service_id}
                onPress={() => toggle(svc.service_id)}
                style={[styles.option, selected && styles.optionSelected]}
              >
                <View style={styles.checkbox}>
                  {selected && (
                    <Ionicons name="checkmark" size={16} color={colors.white} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.optionName}>{svc.name}</Text>
                  <Text style={styles.optionSub}>
                    {svc.duration_minutes} min · ${svc.price}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
        <Button
          label="Done"
          size="lg"
          onPress={confirm}
          containerStyle={{ marginTop: spacing.md }}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: fonts.sizes.sm,
    fontWeight: fonts.weights.medium,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },
  value: {
    flex: 1,
    fontSize: fonts.sizes.base,
    color: colors.text,
  },
  placeholder: {
    color: colors.textMuted,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  empty: {
    color: colors.textMuted,
    fontSize: fonts.sizes.sm,
    paddingVertical: spacing.lg,
    textAlign: "center",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  optionSelected: {
    backgroundColor: colors.primarySoft,
    borderRadius: borderRadius.md,
    borderBottomColor: "transparent",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  optionName: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.text,
  },
  optionSub: {
    fontSize: fonts.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
});
