import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "../../lib/firebase";
import { useAuth } from "../../lib/hooks/useAuth";
import { SHOP_ID } from "../../lib/config";
import { colors, fonts, spacing } from "../../lib/theme";
import type { Appointment, Barber } from "../../lib/types";
import { Tabs, EmptyState, Button } from "../../components/ui";
import BarberCircleRow from "../../components/booking/BarberCircleRow";
import UpcomingBookingCard from "../../components/booking/UpcomingBookingCard";
import HistoryBookingCard from "../../components/booking/HistoryBookingCard";
import BookingActionsSheet from "../../components/booking/BookingActionsSheet";

type TabKey = "active" | "history";

export default function HomeScreen() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<Record<string, Barber>>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("active");
  const [filterBarberId, setFilterBarberId] = useState<string | null>(null);
  const [actionApt, setActionApt] = useState<Appointment | null>(null);

  const handleReschedule = (apt: Appointment) => {
    setActionApt(null);
    router.push({
      pathname: "/(app)/book",
      params: {
        reschedule_apt_id: apt.apt_id,
        prefill_service_ids: apt.service_ids.join(","),
        prefill_barber_id: apt.barber_id,
      },
    });
  };

  const handleCancel = (apt: Appointment) => {
    setActionApt(null);
    Alert.alert(
      "Cancel booking",
      "Are you sure? The slot will be released.",
      [
        { text: "Keep booking", style: "cancel" },
        {
          text: "Cancel booking",
          style: "destructive",
          onPress: async () => {
            try {
              const cancelAppointment = httpsCallable(
                functions,
                "cancelAppointment"
              );
              await cancelAppointment({ apt_id: apt.apt_id });
            } catch (err) {
              Alert.alert("Error", (err as Error).message);
            }
          },
        },
      ]
    );
  };

  // Live appointments
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "appointments"),
      where("client_id", "==", user.uid),
      where("shop_id", "==", SHOP_ID)
    );
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map(
        (d) => ({ ...d.data(), apt_id: d.id } as Appointment)
      );
      // newest first
      list.sort(
        (a, b) =>
          b.start_time.toDate().getTime() - a.start_time.toDate().getTime()
      );
      setAppointments(list);
      setLoading(false);
    });
    return unsub;
  }, [user?.uid]);

  // Barbers (one-shot, fresh each mount)
  useEffect(() => {
    const q = query(
      collection(db, "barbers"),
      where("shop_id", "==", SHOP_ID)
    );
    const unsub = onSnapshot(q, (snap) => {
      const map: Record<string, Barber> = {};
      snap.docs.forEach((d) => {
        map[d.id] = { ...d.data(), barber_id: d.id } as Barber;
      });
      setBarbers(map);
    });
    return unsub;
  }, []);

  const now = new Date();

  const active = useMemo(
    () =>
      appointments
        .filter(
          (a) =>
            a.status === "booked" && a.start_time.toDate().getTime() >= now.getTime()
        )
        .sort(
          (a, b) =>
            a.start_time.toDate().getTime() - b.start_time.toDate().getTime()
        ),
    [appointments]
  );

  const history = useMemo(
    () =>
      appointments.filter(
        (a) =>
          a.status !== "booked" || a.start_time.toDate().getTime() < now.getTime()
      ),
    [appointments]
  );

  const activeBarbers = useMemo(() => {
    const seen = new Set<string>();
    const list: Barber[] = [];
    for (const a of active) {
      if (seen.has(a.barber_id)) continue;
      const b = barbers[a.barber_id];
      if (b) {
        list.push(b);
        seen.add(a.barber_id);
      }
    }
    return list;
  }, [active, barbers]);

  const filteredActive = useMemo(
    () =>
      filterBarberId
        ? active.filter((a) => a.barber_id === filterBarberId)
        : active,
    [active, filterBarberId]
  );

  if (loading) {
    return (
      <SafeAreaView edges={["top"]} style={styles.loadingContainer}>
        <ActivityIndicator color={colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <Text style={styles.title}>Upcoming Bookings</Text>

      <View style={styles.tabsWrap}>
        <Tabs
          tabs={[
            { key: "active", label: "Active booking" },
            { key: "history", label: "History" },
          ]}
          active={activeTab}
          onChange={(key) => setActiveTab(key as TabKey)}
        />
      </View>

      {activeTab === "active" ? (
        active.length === 0 ? (
          <EmptyState
            icon={
              <Ionicons name="calendar-outline" size={56} color={colors.primary} />
            }
            title="No upcoming appointments"
            subtitle="Book your next visit and it'll show up here."
            cta={
              <Button
                label="Book an appointment"
                onPress={() => router.push("/(app)/book")}
              />
            }
          />
        ) : (
          <>
            <BarberCircleRow
              barbers={activeBarbers}
              selectedId={filterBarberId}
              onSelect={setFilterBarberId}
            />
            <FlatList
              style={styles.list}
              contentContainerStyle={styles.listContent}
              data={filteredActive}
              keyExtractor={(a) => a.apt_id}
              ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
              renderItem={({ item, index }) => (
                <UpcomingBookingCard
                  appointment={item}
                  barber={barbers[item.barber_id]}
                  highlighted={index === 0}
                  onPress={() => setActionApt(item)}
                />
              )}
            />
          </>
        )
      ) : history.length === 0 ? (
        <EmptyState
          icon={
            <Ionicons name="time-outline" size={56} color={colors.textMuted} />
          }
          title="No past bookings yet"
          subtitle="Your previous appointments will show up here."
        />
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={history}
          keyExtractor={(a) => a.apt_id}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          renderItem={({ item }) => (
            <HistoryBookingCard
              appointment={item}
              barber={barbers[item.barber_id]}
            />
          )}
        />
      )}

      <BookingActionsSheet
        visible={actionApt !== null}
        onClose={() => setActionApt(null)}
        onReschedule={() => actionApt && handleReschedule(actionApt)}
        onCancel={() => actionApt && handleCancel(actionApt)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: fonts.sizes["2xl"],
    fontWeight: fonts.weights.extrabold,
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  tabsWrap: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing["2xl"],
  },
});
