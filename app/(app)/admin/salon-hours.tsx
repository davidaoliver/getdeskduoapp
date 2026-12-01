import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from "react-native";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { SHOP_ID } from "../../../lib/config";
import { colors, spacing } from "../../../lib/theme";
import type { DayHours, Shop } from "../../../lib/types";
import { BackHeader, Button } from "../../../components/ui";
import DayHoursRow from "../../../components/admin/DayHoursRow";
import TimePickerSheet from "../../../components/admin/TimePickerSheet";

const DAYS: { idx: number; name: string }[] = [
  { idx: 1, name: "Monday" },
  { idx: 2, name: "Tuesday" },
  { idx: 3, name: "Wednesday" },
  { idx: 4, name: "Thursday" },
  { idx: 5, name: "Friday" },
  { idx: 6, name: "Saturday" },
  { idx: 0, name: "Sunday" },
];

type Hours = { [day: number]: DayHours };

const DEFAULT_DAY: DayHours = { open: "09:00", close: "17:00", closed: false };

export default function SalonHoursScreen() {
  const [hours, setHours] = useState<Hours>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [picker, setPicker] = useState<{
    day: number;
    field: "open" | "close";
    initial: string;
  } | null>(null);

  useEffect(() => {
    getDoc(doc(db, "shops", SHOP_ID))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data() as Shop;
          setHours(data.operating_hours ?? {});
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const setDay = (day: number, patch: Partial<DayHours>) => {
    setHours((prev) => {
      const current = prev[day] ?? DEFAULT_DAY;
      const next: DayHours = { ...current, ...patch };
      // closed flag is derived: if open or close is missing, treat as closed
      next.closed = !next.open || !next.close;
      return { ...prev, [day]: next };
    });
  };

  const clearDay = (day: number) => {
    setHours((prev) => ({
      ...prev,
      [day]: { open: "", close: "", closed: true },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "shops", SHOP_ID), {
        operating_hours: hours,
      });
      Alert.alert("Saved", "Salon hours updated.");
    } catch (err) {
      Alert.alert("Error", (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackHeader title="Salon Timing" />
      <ScrollView contentContainerStyle={styles.scroll}>
        {DAYS.map(({ idx, name }) => {
          const day = hours[idx];
          const open = day?.closed ? null : day?.open || null;
          const close = day?.closed ? null : day?.close || null;
          return (
            <DayHoursRow
              key={idx}
              dayName={name}
              open={open}
              close={close}
              onPressOpen={() =>
                setPicker({ day: idx, field: "open", initial: open ?? "09:00" })
              }
              onPressClose={() =>
                setPicker({ day: idx, field: "close", initial: close ?? "17:00" })
              }
              onClear={() => clearDay(idx)}
            />
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={saving ? "Saving…" : "Confirm"}
          size="lg"
          loading={saving}
          onPress={handleSave}
        />
      </View>

      <TimePickerSheet
        visible={picker !== null}
        initialValue={picker?.initial ?? "09:00"}
        title={`Set ${picker?.field === "open" ? "opening" : "closing"} time`}
        onClose={() => setPicker(null)}
        onConfirm={(value) => {
          if (picker) setDay(picker.day, { [picker.field]: value });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing["2xl"],
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    backgroundColor: colors.surface,
  },
});
