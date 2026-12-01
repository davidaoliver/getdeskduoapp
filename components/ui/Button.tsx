import { ReactNode } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle,
} from "react-native";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type Props = TouchableOpacityProps & {
  label: string;
  variant?: Variant;
  size?: Size;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  containerStyle?: ViewStyle;
};

export default function Button({
  label,
  variant = "primary",
  size = "md",
  leadingIcon,
  trailingIcon,
  loading,
  fullWidth = true,
  containerStyle,
  disabled,
  style,
  ...rest
}: Props) {
  const isDisabled = disabled || loading;
  const v = variantStyles[variant];
  const s = sizeStyles[size];

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={isDisabled}
      style={[
        styles.base,
        v.container,
        s.container,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        containerStyle,
        style as ViewStyle,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={v.label.color} />
      ) : (
        <View style={styles.row}>
          {leadingIcon && <View style={styles.icon}>{leadingIcon}</View>}
          <Text style={[styles.label, v.label, s.label]}>{label}</Text>
          {trailingIcon && <View style={styles.icon}>{trailingIcon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.pill,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  fullWidth: {
    alignSelf: "stretch",
  },
  disabled: {
    opacity: 0.5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontWeight: fonts.weights.semibold,
  },
});

const variantStyles = {
  primary: {
    container: { backgroundColor: colors.primary },
    label: { color: colors.white },
  },
  secondary: {
    container: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    label: { color: colors.text },
  },
  ghost: {
    container: { backgroundColor: "transparent" },
    label: { color: colors.primary },
  },
  danger: {
    container: { backgroundColor: colors.error },
    label: { color: colors.white },
  },
} as const;

const sizeStyles = {
  sm: {
    container: { paddingHorizontal: spacing.lg, paddingVertical: 8 },
    label: { fontSize: fonts.sizes.sm },
  },
  md: {
    container: { paddingHorizontal: spacing.xl, paddingVertical: 12 },
    label: { fontSize: fonts.sizes.base },
  },
  lg: {
    container: { paddingHorizontal: spacing.xl, paddingVertical: 16 },
    label: { fontSize: fonts.sizes.lg },
  },
} as const;
