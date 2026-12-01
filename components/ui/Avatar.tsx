import { Image, StyleSheet, Text, View, ViewStyle } from "react-native";
import { colors, fonts } from "../../lib/theme";

type Size = "sm" | "md" | "lg" | "xl";

type Props = {
  uri?: string | null;
  name?: string;
  size?: Size;
  style?: ViewStyle;
};

const dimensions: Record<Size, number> = {
  sm: 32,
  md: 48,
  lg: 64,
  xl: 96,
};

export default function Avatar({ uri, name, size = "md", style }: Props) {
  const dim = dimensions[size];
  const initial = (name?.trim().charAt(0) || "?").toUpperCase();
  const fontSize = Math.round(dim * 0.42);

  return (
    <View
      style={[
        styles.base,
        {
          width: dim,
          height: dim,
          borderRadius: dim / 2,
          backgroundColor: colors.primarySoft,
        },
        style,
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: dim, height: dim, borderRadius: dim / 2 }}
        />
      ) : (
        <Text
          style={{
            fontSize,
            fontWeight: fonts.weights.bold,
            color: colors.primary,
          }}
        >
          {initial}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
