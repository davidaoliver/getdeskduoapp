import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { useAuth } from "../../../lib/hooks/useAuth";
import { SHOP_ID } from "../../../lib/config";
import { colors, fonts, spacing } from "../../../lib/theme";
import type { Barber, Service } from "../../../lib/types";
import { Button, EmptyState } from "../../../components/ui";
import BarberListCard from "../../../components/admin/BarberListCard";

export default function StaffListScreen() {
  const { role } = useAuth();
  const isSuperAdmin = role === "super_admin";

  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qB = query(
      collection(db, "barbers"),
      where("shop_id", "==", SHOP_ID)
    );
    const unsubB = onSnapshot(qB, (snap) => {
      setBarbers(
        snap.docs.map((d) => ({ ...d.data(), barber_id: d.id } as Barber))
      );
      setLoading(false);
    });
    const qS = query(
      collection(db, "services"),
      where("shop_id", "==", SHOP_ID)
    );
    const unsubS = onSnapshot(qS, (snap) => {
      setServices(
        snap.docs.map((d) => ({ ...d.data(), service_id: d.id } as Service))
      );
    });
    return () => {
      unsubB();
      unsubS();
    };
  }, []);

  const confirmDelete = (barber: Barber) => {
    Alert.alert(
      "Remove barber",
      `Deactivate ${barber.display_name}? They'll stop appearing in the booking flow but past appointments stay.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Deactivate",
          style: "destructive",
          onPress: async () => {
            await updateDoc(doc(db, "barbers", barber.barber_id), {
              active: false,
            });
          },
        },
      ]
    );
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
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Barbers</Text>

        {isSuperAdmin && (
          <Button
            label="Add New Barber"
            size="lg"
            leadingIcon={
              <Ionicons name="add-circle-outline" size={20} color={colors.white} />
            }
            onPress={() => router.push("/(app)/admin/staff/new")}
          />
        )}

        <View style={styles.list}>
          {barbers.length === 0 ? (
            <EmptyState
              icon={
                <Ionicons name="people-outline" size={56} color={colors.textMuted} />
              }
              title="No barbers yet"
              subtitle={
                isSuperAdmin
                  ? "Tap Add New Barber to set up your first one."
                  : "Ask the shop owner to add you to the team."
              }
            />
          ) : (
            barbers.map((b) => (
              <BarberListCard
                key={b.barber_id}
                barber={b}
                services={services}
                onEdit={() =>
                  router.push(`/(app)/admin/staff/edit/${b.barber_id}`)
                }
                onDelete={() => confirmDelete(b)}
              />
            ))
          )}
        </View>
      </ScrollView>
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
    padding: spacing.lg,
    paddingBottom: spacing["2xl"],
  },
  title: {
    fontSize: fonts.sizes["2xl"],
    fontWeight: fonts.weights.extrabold,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  list: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
});
