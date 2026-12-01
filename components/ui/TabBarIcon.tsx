import { Ionicons } from "@expo/vector-icons";

type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

type Props = {
  name: IoniconsName;
  activeName?: IoniconsName;
  color: string;
  focused: boolean;
  size?: number;
};

export default function TabBarIcon({
  name,
  activeName,
  color,
  focused,
  size = 24,
}: Props) {
  return (
    <Ionicons name={focused && activeName ? activeName : name} size={size} color={color} />
  );
}
