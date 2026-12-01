import { ReactNode } from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { colors, fonts, spacing } from "../../lib/theme";

type Props = {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  cta?: ReactNode;
  style?: ViewStyle;
};

export default function EmptyState({ icon, title, subtitle, cta, style }: Props) {
  return (
    <View style={[styles.container, style]}>
      {icon && <View style={styles.icon}>{icon}</View>}
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {cta && <View style={styles.cta}>{cta}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing["3xl"],
    paddingHorizontal: spacing.xl,
  },
  icon: {
    marginBottom: spacing.lg,
    opacity: 0.6,
  },
  title: {
    fontSize: fonts.sizes.lg,
    fontWeight: fonts.weights.semibold,
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: fonts.sizes.sm,
    color: colors.textMuted,
    textAlign: "center",
    maxWidth: 280,
  },
  cta: {
    marginTop: spacing.xl,
    alignSelf: "stretch",
  },
});
