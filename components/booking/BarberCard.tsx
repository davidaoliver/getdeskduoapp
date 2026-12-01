import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Avatar, Chip } from "../ui";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";
import type { Service } from "../../lib/types";

type Props = {
  name: string;
  subtitle?: string;
  photoUrl?: string | null;
  services?: Service[];
  selected?: boolean;
  onPress: () => void;
};

export default function BarberCard({
  name,
  subtitle,
  photoUrl,
  services,
  selected,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={styles.headerRow}>
        <Avatar uri={photoUrl} name={name} size="lg" />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {subtitle ? (
            <Text style={styles.sub} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <Ionicons
          name={selected ? "checkmark-circle" : "chevron-forward"}
          size={24}
          color={selected ? colors.primary : colors.textMuted}
        />
      </View>

      {services && services.length > 0 && (
        <>
          <View style={styles.divider} />
          <View style={styles.chipRow}>
            {services.slice(0, 5).map((s) => (
              <Chip key={s.service_id} label={s.name} variant="outlined" />
            ))}
            {services.length > 5 && (
              <Chip
                label={`+${services.length - 5} more`}
                variant="soft"
              />
            )}
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardSurface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  cardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.text,
  },
  sub: {
    fontSize: fonts.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
});
