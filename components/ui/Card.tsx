import { ReactNode } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  ViewProps,
  ViewStyle,
} from "react-native";
import { colors, borderRadius, spacing, shadows } from "../../lib/theme";

type Props = ViewProps & {
  children: ReactNode;
  onPress?: () => void;
  padded?: boolean;
  elevated?: boolean;
  bordered?: boolean;
  style?: ViewStyle;
};

export default function Card({
  children,
  onPress,
  padded = true,
  elevated = false,
  bordered = true,
  style,
  ...rest
}: Props) {
  const cardStyle = [
    styles.base,
    bordered && styles.bordered,
    padded && styles.padded,
    elevated && shadows.md,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={cardStyle}>
        {children}
      </TouchableOpacity>
    );
  }
  return (
    <View style={cardStyle} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.cardSurface,
    borderRadius: borderRadius.lg,
  },
  bordered: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  padded: {
    padding: spacing.lg,
  },
});
