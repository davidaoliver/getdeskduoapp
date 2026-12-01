import { Stack, router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { SHOP_ID } from "../../../../lib/config";
import { colors } from "../../../../lib/theme";
import type { Service } from "../../../../lib/types";
import { BackHeader } from "../../../../components/ui";
import BarberForm, {
  type BarberFormValues,
} from "../../../../components/admin/BarberForm";
import { uploadBarberPhoto } from "../../../../lib/storage";

const EMPTY_SCHEDULE = {
  1: { open: "09:00", close: "17:00" },
  2: { open: "09:00", close: "17:00" },
  3: { open: "09:00", close: "17:00" },
  4: { open: "09:00", close: "17:00" },
  5: { open: "09:00", close: "17:00" },
  6: null,
  0: null,
};

export default function NewBarberScreen() {
  const [services, setServices] = useState<Service[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, "services"),
      where("shop_id", "==", SHOP_ID)
    );
    return onSnapshot(q, (snap) => {
      setServices(
        snap.docs.map((d) => ({ ...d.data(), service_id: d.id } as Service))
      );
    });
  }, []);

  const handleSubmit = async (
    values: BarberFormValues,
    localPhotoUri?: string
  ) => {
    setSaving(true);
    try {
      // 1. Create barber doc to get its ID
      const barberRef = await addDoc(collection(db, "barbers"), {
        shop_id: SHOP_ID,
        user_id: "",
        display_name: values.display_name,
        bio: values.bio,
        photo_url: "",
        services_offered: values.services_offered,
        active: true,
      });

      // 2. Upload photo (if any) and patch barber doc
      let photoUrl = "";
      if (localPhotoUri) {
        photoUrl = await uploadBarberPhoto(localPhotoUri, SHOP_ID, barberRef.id);
        await updateDoc(barberRef, { photo_url: photoUrl });
      }

      // 3. Write availability docs (one per enabled day)
      const batch = writeBatch(db);
      for (const [dayStr, shift] of Object.entries(values.schedule)) {
        const day = Number(dayStr);
        if (!shift) continue;
        const availId = `${barberRef.id}_${day}`;
        batch.set(doc(db, "availability", availId), {
          barber_id: barberRef.id,
          shop_id: SHOP_ID,
          day_of_week: day,
          start_time: shift.open,
          end_time: shift.close,
        });
      }
      await batch.commit();

      router.back();
    } catch (err) {
      Alert.alert("Error", (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackHeader title="Add Barber" />
      <BarberForm
        initial={{
          display_name: "",
          bio: "",
          photo_url: "",
          services_offered: [],
          schedule: EMPTY_SCHEDULE,
        }}
        services={services}
        saving={saving}
        submitLabel="Add Barber"
        onSubmit={handleSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
