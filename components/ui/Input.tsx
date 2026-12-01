import { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { colors, fonts, borderRadius, spacing } from "../../lib/theme";

type Props = TextInputProps & {
  label?: string;
  hint?: string;
  error?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  containerStyle?: ViewStyle;
};

export default function Input({
  label,
  hint,
  error,
  leadingIcon,
  trailingIcon,
  containerStyle,
  style,
  ...rest
}: Props) {
  return (
    <View style={containerStyle}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.row, error && styles.rowError]}>
        {leadingIcon && <View style={styles.icon}>{leadingIcon}</View>}
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={[styles.input, style]}
          {...rest}
        />
        {trailingIcon && <View style={styles.icon}>{trailingIcon}</View>}
      </View>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  rowError: {
    borderColor: colors.error,
  },
  icon: {
    paddingHorizontal: spacing.xs,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: fonts.sizes.base,
    color: colors.text,
  },
  hint: {
    fontSize: fonts.sizes.xs,
    color: colors.textMuted,
    marginTop: 4,
  },
  errorText: {
    fontSize: fonts.sizes.xs,
    color: colors.error,
    marginTop: 4,
  },
});
