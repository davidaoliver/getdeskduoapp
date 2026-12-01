import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { getFirestore } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";
import { format } from "date-fns";
import { sendExpoPush } from "../lib/expoPush";
import { writeNotification } from "./writeNotification";

/**
 * Fires when a new appointment is created (via bookAppointment or admin walk-in).
 * Notifies the client and the barber's user account (if linked) in-app and via push.
 * Also handles reschedules — if rescheduled_from is set, uses the "rescheduled"
 * notification type instead of "booked".
 */
export const onAppointmentBooked = onDocumentCreated(
  "appointments/{aptId}",
  async (event) => {
    const apt = event.data?.data();
    if (!apt) return;

    const db = getFirestore();
    const isReschedule = !!apt.rescheduled_from;

    const start = apt.start_time?.toDate?.();
    if (!start) return;
    const dateLabel = format(start, "EEE, MMM d 'at' HH:mm");

    // Resolve client (skip walk-ins without account)
    const clientId: string | undefined = apt.client_id;
    let clientToken: string | undefined;
    if (clientId) {
      const clientDoc = await db.collection("users").doc(clientId).get();
      clientToken = clientDoc.data()?.expo_push_token;
    }

    // Resolve barber name + linked user
    const barberDoc = await db.collection("barbers").doc(apt.barber_id as string).get();
    const barber = barberDoc.data();
    const barberName = barber?.display_name ?? "your barber";

    let barberUserId: string | undefined;
    let barberToken: string | undefined;
    const barberUserIdRaw = barber?.user_id as string | undefined;
    if (barberUserIdRaw) {
      barberUserId = barberUserIdRaw;
      const userDoc = await db.collection("users").doc(barberUserIdRaw).get();
      barberToken = userDoc.data()?.expo_push_token;
    }

    const tasks: Promise<unknown>[] = [];

    // Client notification
    if (clientId) {
      tasks.push(
        writeNotification({
          userId: clientId,
          shopId: apt.shop_id,
          type: isReschedule ? "booking_rescheduled" : "booking_confirmed",
          title: isReschedule ? "Appointment rescheduled" : "Booking confirmed",
          body: `${barberName} · ${dateLabel}`,
          aptId: apt.apt_id ?? event.params.aptId,
          barberId: apt.barber_id,
        })
      );
    }

    // Barber notification
    if (barberUserId) {
      tasks.push(
        writeNotification({
          userId: barberUserId,
          shopId: apt.shop_id,
          type: isReschedule ? "barber_reschedule" : "barber_new_booking",
          title: isReschedule ? "Appointment moved" : "New appointment",
          body: `${dateLabel}`,
          aptId: apt.apt_id ?? event.params.aptId,
        })
      );
    }

    // Push messages
    const pushes: Parameters<typeof sendExpoPush>[0] = [];
    if (clientToken) {
      pushes.push({
        to: clientToken,
        title: isReschedule ? "Your appointment was rescheduled" : "Booking confirmed",
        body: `${barberName} · ${dateLabel}`,
        data: { apt_id: apt.apt_id ?? event.params.aptId },
      });
    }
    if (barberToken) {
      pushes.push({
        to: barberToken,
        title: isReschedule ? "Appointment rescheduled" : "New appointment booked",
        body: `${dateLabel}`,
        data: { apt_id: apt.apt_id ?? event.params.aptId },
      });
    }
    if (pushes.length > 0) tasks.push(sendExpoPush(pushes));

    await Promise.all(tasks);
    logger.info("onAppointmentBooked sent", {
      aptId: event.params.aptId,
      isReschedule,
      clientNotified: !!clientId,
      barberNotified: !!barberUserId,
    });
  }
);
