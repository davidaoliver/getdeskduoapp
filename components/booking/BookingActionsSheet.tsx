import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BottomSheet } from "../ui";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";

type Props = {
  visible: boolean;
  onClose: () => void;
  onReschedule: () => void;
  onCancel: () => void;
};

export default function BookingActionsSheet({
  visible,
  onClose,
  onReschedule,
  onCancel,
}: Props) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Manage booking">
      <Pressable style={styles.row} onPress={onReschedule}>
        <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="swap-horizontal" size={22} color={colors.primary} />
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>Reschedule</Text>
          <Text style={styles.sub}>Pick a new date and time</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>
      <Pressable style={styles.row} onPress={onCancel}>
        <View style={[styles.icon, { backgroundColor: colors.errorSoft }]}>
          <Ionicons name="close-circle-outline" size={22} color={colors.error} />
        </View>
        <View style={styles.body}>
          <Text style={[styles.title, { color: colors.error }]}>Cancel booking</Text>
          <Text style={styles.sub}>Free up the slot</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: borderRadius.md,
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
  title: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.text,
  },
  sub: {
    fontSize: fonts.sizes.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
});
