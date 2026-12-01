import { Stack, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, View } from "react-native";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../../../../lib/firebase";
import { SHOP_ID } from "../../../../../lib/config";
import { colors } from "../../../../../lib/theme";
import type { Availability, Barber, Service } from "../../../../../lib/types";
import { BackHeader } from "../../../../../components/ui";
import BarberForm, {
  type BarberFormValues,
} from "../../../../../components/admin/BarberForm";
import type { Schedule } from "../../../../../components/admin/AvailabilityEditor";
import { uploadBarberPhoto } from "../../../../../lib/storage";

export default function EditBarberScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [services, setServices] = useState<Service[]>([]);
  const [initial, setInitial] = useState<BarberFormValues | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      const [svcSnap, barberSnap, availSnap] = await Promise.all([
        getDocs(
          query(collection(db, "services"), where("shop_id", "==", SHOP_ID))
        ),
        getDoc(doc(db, "barbers", id)),
        getDocs(
          query(collection(db, "availability"), where("barber_id", "==", id))
        ),
      ]);
      if (cancelled) return;

      const svcList = svcSnap.docs.map(
        (d) => ({ ...d.data(), service_id: d.id } as Service)
      );
      setServices(svcList);

      if (!barberSnap.exists()) {
        Alert.alert("Not found", "This barber no longer exists.");
        router.back();
        return;
      }
      const barber = { ...barberSnap.data(), barber_id: barberSnap.id } as Barber;

      const schedule: Schedule = {};
      for (let d = 0; d < 7; d++) schedule[d] = null;
      availSnap.docs.forEach((d) => {
        const a = d.data() as Availability;
        schedule[a.day_of_week] = {
          open: a.start_time,
          close: a.end_time,
        };
      });

      setInitial({
        display_name: barber.display_name,
        bio: barber.bio || "",
        photo_url: barber.photo_url || "",
        services_offered: barber.services_offered,
        schedule,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async (
    values: BarberFormValues,
    localPhotoUri?: string
  ) => {
    if (!id) return;
    setSaving(true);
    try {
      let photoUrl = values.photo_url;
      if (localPhotoUri) {
        photoUrl = await uploadBarberPhoto(localPhotoUri, SHOP_ID, id);
      }

      await updateDoc(doc(db, "barbers", id), {
        display_name: values.display_name,
        bio: values.bio,
        photo_url: photoUrl,
        services_offered: values.services_offered,
      });

      // Replace availability docs for this barber
      const existing = await getDocs(
        query(collection(db, "availability"), where("barber_id", "==", id))
      );
      const batch = writeBatch(db);
      existing.docs.forEach((d) => batch.delete(d.ref));
      for (const [dayStr, shift] of Object.entries(values.schedule)) {
        const day = Number(dayStr);
        if (!shift) continue;
        const availId = `${id}_${day}`;
        batch.set(doc(db, "availability", availId), {
          barber_id: id,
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

  if (!initial) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ headerShown: false }} />
        <BackHeader title="Edit Barber" />
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackHeader title="Edit Barber" />
      <BarberForm
        initial={initial}
        services={services}
        saving={saving}
        submitLabel="Save changes"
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
  center: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
