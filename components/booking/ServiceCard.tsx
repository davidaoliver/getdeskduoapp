import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";
import type { Service } from "../../lib/types";

type Props = {
  service: Service;
  selected: boolean;
  onPress: () => void;
};

export default function ServiceCard({ service, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={styles.row}>
        <View style={styles.checkbox}>
          {selected && (
            <Ionicons name="checkmark" size={16} color={colors.white} />
          )}
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, selected && styles.nameSelected]}>
            {service.name}
          </Text>
          <Text style={styles.sub}>{service.duration_minutes} min</Text>
        </View>
        <Text style={[styles.price, selected && styles.priceSelected]}>
          ${service.price}
        </Text>
      </View>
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.text,
  },
  nameSelected: {
    color: colors.primary,
  },
  sub: {
    fontSize: fonts.sizes.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  price: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.bold,
    color: colors.text,
  },
  priceSelected: {
    color: colors.primary,
  },
});
