import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Avatar } from "../ui";
import { colors, fonts, spacing } from "../../lib/theme";
import type { Barber } from "../../lib/types";

type Props = {
  barbers: Barber[];
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
};

export default function BarberCircleRow({
  barbers,
  selectedId,
  onSelect,
}: Props) {
  if (barbers.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {barbers.map((barber) => {
        const selected = barber.barber_id === selectedId;
        return (
          <Pressable
            key={barber.barber_id}
            style={styles.item}
            onPress={() => onSelect?.(selected ? null : barber.barber_id)}
          >
            <View style={[styles.avatarWrap, selected && styles.avatarWrapSelected]}>
              <Avatar
                uri={barber.photo_url}
                name={barber.display_name}
                size="lg"
              />
            </View>
            <Text style={styles.name} numberOfLines={1}>
              {barber.display_name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.lg,
  },
  item: {
    alignItems: "center",
    width: 76,
  },
  avatarWrap: {
    padding: 3,
    borderRadius: 9999,
    backgroundColor: "transparent",
  },
  avatarWrapSelected: {
    backgroundColor: colors.primarySoft,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  name: {
    marginTop: 6,
    fontSize: fonts.sizes.xs,
    color: colors.textSecondary,
    textAlign: "center",
    fontWeight: fonts.weights.medium,
  },
});
