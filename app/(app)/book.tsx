import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { format } from "date-fns";
import {
  collection,
  getDocs,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "../../lib/firebase";
import { SHOP_ID } from "../../lib/config";
import { colors, fonts, spacing } from "../../lib/theme";
import type { Barber, Service } from "../../lib/types";
import { Button, Card, EmptyState } from "../../components/ui";
import ServiceCard from "../../components/booking/ServiceCard";
import BarberCard from "../../components/booking/BarberCard";
import AvailabilityCalendar from "../../components/booking/AvailabilityCalendar";
import TimeSlotGrid, { type TimeSlotItem } from "../../components/booking/TimeSlotGrid";

type Step = "barber" | "service" | "date" | "time" | "confirm";

const ANY = "any";

export default function BookScreen() {
  const params = useLocalSearchParams<{
    reschedule_apt_id?: string;
    prefill_service_ids?: string;
    prefill_barber_id?: string;
  }>();
  const rescheduleAptId = params.reschedule_apt_id || null;
  const isReschedule = !!rescheduleAptId;

  const [step, setStep] = useState<Step>("barber");

  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
  const [availableDays, setAvailableDays] = useState<Set<number>>(new Set());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<TimeSlotItem[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotItem | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  // Load barbers + services
  useEffect(() => {
    const qB = query(
      collection(db, "barbers"),
      where("shop_id", "==", SHOP_ID),
      where("active", "==", true)
    );
    const unsubB = onSnapshot(qB, (snap) => {
      setBarbers(
        snap.docs.map((d) => ({ ...d.data(), barber_id: d.id } as Barber))
      );
    });

    const qS = query(
      collection(db, "services"),
      where("shop_id", "==", SHOP_ID),
      where("active", "==", true)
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

  // Reschedule prefill: preselect services + barber from URL params, jump to date step
  useEffect(() => {
    if (prefilled || !isReschedule) return;
    if (!params.prefill_service_ids || !params.prefill_barber_id) return;
    const svcIds = params.prefill_service_ids.split(",").filter(Boolean);
    setSelectedServices(svcIds);
    handleSelectBarber(params.prefill_barber_id, "date");
    setPrefilled(true);
  }, [params, isReschedule, prefilled]);

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  // For "any available barber", treat union of all services as offered.
  // For a specific barber, show only their services (or all if `services_offered` is empty).
  const servicesForSelectedBarber = useMemo(() => {
    if (!selectedBarber) return services;
    if (selectedBarber === ANY) return services;
    const b = barbers.find((x) => x.barber_id === selectedBarber);
    if (!b) return services;
    if (b.services_offered.length === 0) return services;
    return services.filter((s) => b.services_offered.includes(s.service_id));
  }, [services, barbers, selectedBarber]);

  // Lookup of services offered by each barber, used for the chip preview on cards.
  const servicesByBarber = useMemo(() => {
    const map: Record<string, Service[]> = {};
    for (const b of barbers) {
      map[b.barber_id] =
        b.services_offered.length === 0
          ? services
          : services.filter((s) => b.services_offered.includes(s.service_id));
    }
    return map;
  }, [barbers, services]);

  const totalPrice = useMemo(
    () =>
      selectedServices.reduce((sum, id) => {
        const svc = services.find((s) => s.service_id === id);
        return sum + (svc?.price || 0);
      }, 0),
    [selectedServices, services]
  );

  const totalDuration = useMemo(
    () =>
      selectedServices.reduce((sum, id) => {
        const svc = services.find((s) => s.service_id === id);
        return sum + (svc?.duration_minutes || 0);
      }, 0),
    [selectedServices, services]
  );

  // When the user picks a barber, load their day-of-week availability and
  // advance. If services are already selected (reschedule prefill), jump
  // straight to date; otherwise show the service step.
  const handleSelectBarber = async (
    barberId: string,
    nextStep: Step = "service"
  ) => {
    setSelectedBarber(barberId);
    setSelectedDate(null);
    setSelectedSlot(null);

    const qAvail =
      barberId === ANY
        ? query(collection(db, "availability"), where("shop_id", "==", SHOP_ID))
        : query(collection(db, "availability"), where("barber_id", "==", barberId));
    const snap = await getDocs(qAvail);
    const days = new Set<number>();
    snap.docs.forEach((d) => days.add(d.data().day_of_week as number));
    setAvailableDays(days);
    setStep(nextStep);
  };

  const handleSelectDate = async (dateString: string) => {
    setSelectedDate(dateString);
    setSelectedSlot(null);
    setLoadingSlots(true);
    try {
      const checkAvailability = httpsCallable(functions, "checkAvailability");
      const result = await checkAvailability({
        shop_id: SHOP_ID,
        barber_id: selectedBarber,
        service_ids: selectedServices,
        date: dateString,
      });
      const list = (result.data as { slots?: TimeSlotItem[] }).slots ?? [];
      setSlots(list);
      setStep("time");
    } catch (err) {
      Alert.alert("Error", (err as Error).message || "Failed to load times.");
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleConfirm = async () => {
    if (!selectedSlot || selectedServices.length === 0) return;
    setBooking(true);
    try {
      if (isReschedule && rescheduleAptId) {
        const reschedule = httpsCallable(functions, "rescheduleAppointment");
        await reschedule({
          apt_id: rescheduleAptId,
          new_start_time: selectedSlot.start_time,
          new_barber_id: selectedSlot.barber_id,
        });
        Alert.alert(
          "Rescheduled",
          "Your appointment has been moved to the new time.",
          [{ text: "OK", onPress: () => router.replace("/(app)/home") }]
        );
      } else {
        const bookAppointment = httpsCallable(functions, "bookAppointment");
        await bookAppointment({
          shop_id: SHOP_ID,
          barber_id: selectedSlot.barber_id,
          service_ids: selectedServices,
          start_time: selectedSlot.start_time,
          source: "app",
        });
        Alert.alert(
          "Booked!",
          "Your appointment is confirmed. You'll receive a reminder before your visit.",
          [{ text: "OK", onPress: () => router.replace("/(app)/home") }]
        );
      }
    } catch (err) {
      Alert.alert(
        isReschedule ? "Reschedule failed" : "Booking failed",
        (err as Error).message || "This time may no longer be available."
      );
    } finally {
      setBooking(false);
    }
  };

  const reset = () => {
    setStep("barber");
    setSelectedServices([]);
    setSelectedBarber(null);
    setAvailableDays(new Set());
    setSelectedDate(null);
    setSlots([]);
    setSelectedSlot(null);
  };

  // ---- Render ----

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
      {/* Step 1: Barber */}
      {step === "barber" && (
        <>
          <Text style={styles.title}>Choose your barber</Text>
          <Text style={styles.subtitle}>
            Tap a barber to see their services and prices.
          </Text>

          <View style={styles.list}>
            <BarberCard
              name="Any available barber"
              subtitle="We'll match you with the next open expert"
              onPress={() => handleSelectBarber(ANY)}
            />
            {barbers.map((b) => (
              <BarberCard
                key={b.barber_id}
                name={b.display_name}
                subtitle={b.bio}
                photoUrl={b.photo_url}
                services={servicesByBarber[b.barber_id]}
                onPress={() => handleSelectBarber(b.barber_id)}
              />
            ))}
            {barbers.length === 0 && (
              <EmptyState
                title="No barbers yet"
                subtitle="The shop hasn't added barbers. Check back soon."
              />
            )}
          </View>
        </>
      )}

      {/* Step 2: Service */}
      {step === "service" && (
        <>
          <Text style={styles.title}>Choose your service</Text>
          <Text style={styles.subtitle}>
            {selectedBarber === ANY
              ? "Pick one or more — we'll match you with whoever's open."
              : `${
                  barbers.find((b) => b.barber_id === selectedBarber)
                    ?.display_name ?? "Your barber"
                } offers these. Pick one or more.`}
          </Text>

          {servicesForSelectedBarber.length === 0 ? (
            <EmptyState
              title="No services yet"
              subtitle="This barber doesn't have any services published yet."
            />
          ) : (
            <View style={styles.list}>
              {servicesForSelectedBarber.map((svc) => (
                <ServiceCard
                  key={svc.service_id}
                  service={svc}
                  selected={selectedServices.includes(svc.service_id)}
                  onPress={() => toggleService(svc.service_id)}
                />
              ))}
            </View>
          )}

          <View style={styles.footer}>
            <Button
              label={
                selectedServices.length === 0
                  ? "Pick at least one service"
                  : `Continue · ${totalDuration} min · $${totalPrice}`
              }
              onPress={() => setStep("date")}
              size="lg"
              disabled={selectedServices.length === 0}
            />
          </View>
          <Button
            label="Back"
            variant="ghost"
            onPress={() => setStep("barber")}
            containerStyle={{ marginTop: spacing.md }}
          />
        </>
      )}

      {/* Step 3: Date */}
      {step === "date" && (
        <>
          <Text style={styles.title}>Pick a date</Text>
          <Text style={styles.subtitle}>
            Highlighted days are when{" "}
            {selectedBarber === ANY
              ? "any barber is"
              : `${barbers.find((b) => b.barber_id === selectedBarber)?.display_name ?? "your barber"} is`}{" "}
            available.
          </Text>

          <Card padded={false} style={styles.calendarCard}>
            <AvailabilityCalendar
              availableDaysOfWeek={availableDays}
              selectedDate={selectedDate}
              onSelectDate={handleSelectDate}
            />
          </Card>

          {loadingSlots && (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.loadingText}>Loading times…</Text>
            </View>
          )}

          <Button
            label="Back"
            variant="ghost"
            onPress={() => setStep("service")}
            containerStyle={{ marginTop: spacing.md }}
          />
        </>
      )}

      {/* Step 4: Time */}
      {step === "time" && selectedDate && (
        <>
          <Text style={styles.title}>Pick a time</Text>
          <Text style={styles.subtitle}>
            {format(new Date(selectedDate), "EEEE, MMMM d")}
          </Text>

          {slots.length === 0 ? (
            <EmptyState
              title="No times available"
              subtitle="Try a different day."
            />
          ) : (
            <TimeSlotGrid
              slots={slots}
              selectedStart={selectedSlot?.start_time ?? null}
              onSelect={(slot) => {
                setSelectedSlot(slot);
                setStep("confirm");
              }}
              showBarberName={selectedBarber === ANY}
            />
          )}

          <Button
            label="Back"
            variant="ghost"
            onPress={() => setStep("date")}
            containerStyle={{ marginTop: spacing.lg }}
          />
        </>
      )}

      {/* Step 5: Confirm */}
      {step === "confirm" && selectedSlot && selectedDate && (
        <>
          <Text style={styles.title}>Confirm your booking</Text>
          <Text style={styles.subtitle}>
            Looks good? Tap confirm and you're set.
          </Text>

          <Card>
            <SummaryRow label="Barber" value={selectedSlot.barber_name ?? "Your barber"} />
            <SummaryRow
              label="Date & time"
              value={`${format(new Date(selectedDate), "EEE, MMM d")} at ${format(
                new Date(selectedSlot.start_time),
                "HH:mm"
              )}`}
            />
            <SummaryRow
              label="Services"
              value={selectedServices
                .map(
                  (id) => services.find((s) => s.service_id === id)?.name || ""
                )
                .filter(Boolean)
                .join(" · ")}
            />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${totalPrice}</Text>
            </View>
          </Card>

          <Button
            label={booking ? "Booking…" : "Confirm appointment"}
            onPress={handleConfirm}
            loading={booking}
            disabled={booking}
            size="lg"
            containerStyle={{ marginTop: spacing.xl }}
          />
          <Button
            label="Start over"
            variant="ghost"
            onPress={reset}
            containerStyle={{ marginTop: spacing.sm }}
          />
        </>
      )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing["3xl"],
  },
  title: {
    fontSize: fonts.sizes["2xl"],
    fontWeight: fonts.weights.extrabold,
    color: colors.text,
    marginTop: spacing.md,
  },
  subtitle: {
    fontSize: fonts.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  list: {
    gap: spacing.sm,
  },
  footer: {
    marginTop: spacing.xl,
  },
  calendarCard: {
    overflow: "hidden",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: fonts.sizes.sm,
  },
  summaryRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  summaryLabel: {
    fontSize: fonts.sizes.xs,
    color: colors.textMuted,
    fontWeight: fonts.weights.semibold,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  summaryValue: {
    fontSize: fonts.sizes.base,
    color: colors.text,
    marginTop: 2,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  totalLabel: {
    fontSize: fonts.sizes.base,
    fontWeight: fonts.weights.semibold,
    color: colors.text,
  },
  totalValue: {
    fontSize: fonts.sizes.xl,
    fontWeight: fonts.weights.extrabold,
    color: colors.primary,
  },
});
