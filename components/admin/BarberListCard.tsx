import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Avatar, Chip } from "../ui";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";
import type { Barber, Service } from "../../lib/types";

type Props = {
  barber: Barber;
  services: Service[];
  onEdit: () => void;
  onDelete: () => void;
};

export default function BarberListCard({
  barber,
  services,
  onEdit,
  onDelete,
}: Props) {
  const expertise = services.filter((s) =>
    barber.services_offered.includes(s.service_id)
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Avatar
          uri={barber.photo_url}
          name={barber.display_name}
          size="md"
        />
        <Text style={styles.name} numberOfLines={1}>
          {barber.display_name}
        </Text>
        <Pressable hitSlop={8} onPress={onEdit} style={styles.iconBtn}>
          <Ionicons name="create-outline" size={22} color={colors.text} />
        </Pressable>
        <Pressable hitSlop={8} onPress={onDelete} style={styles.iconBtn}>
          <Ionicons name="trash-outline" size={22} color={colors.text} />
        </Pressable>
      </View>
      <View style={styles.divider} />
      <Text style={styles.sectionLabel}>Expertise</Text>
      <View style={styles.chipRow}>
        {expertise.length === 0 ? (
          <Text style={styles.muted}>None set</Text>
        ) : (
          expertise.map((s) => (
            <Chip key={s.service_id} label={s.name} variant="outlined" />
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardSurface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  name: {
    flex: 1,
    fontSize: fonts.sizes.lg,
    fontWeight: fonts.weights.bold,
    color: colors.text,
  },
  iconBtn: {
    padding: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    fontSize: fonts.sizes.sm,
    fontWeight: fonts.weights.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  muted: {
    color: colors.textMuted,
    fontSize: fonts.sizes.sm,
  },
});
