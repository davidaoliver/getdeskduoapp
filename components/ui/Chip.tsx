import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";

type Variant = "outlined" | "soft" | "solid";

type Props = {
  label: string;
  variant?: Variant;
  selected?: boolean;
  onPress?: () => void;
  containerStyle?: ViewStyle;
};

export default function Chip({
  label,
  variant = "outlined",
  selected = false,
  onPress,
  containerStyle,
}: Props) {
  const v = selected ? selectedStyles : variantStyles[variant];
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper onPress={onPress} style={[styles.base, v.container, containerStyle]}>
      <Text style={[styles.label, v.label]}>{label}</Text>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.pill,
    alignSelf: "flex-start",
  },
  label: {
    fontSize: fonts.sizes.sm,
    fontWeight: fonts.weights.medium,
  },
});

const variantStyles = {
  outlined: {
    container: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: colors.border,
    },
    label: { color: colors.text },
  },
  soft: {
    container: { backgroundColor: colors.primarySoft },
    label: { color: colors.primary },
  },
  solid: {
    container: { backgroundColor: colors.primary },
    label: { color: colors.white },
  },
} as const;

const selectedStyles = {
  container: {
    backgroundColor: colors.primary,
    borderWidth: 0,
  },
  label: { color: colors.white },
} as const;
