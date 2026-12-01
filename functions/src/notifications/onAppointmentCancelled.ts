import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import { getFirestore } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";
import { format } from "date-fns";
import { sendExpoPush } from "../lib/expoPush";
import { writeNotification } from "./writeNotification";

/**
 * Fires when an appointment doc is updated. We only act when status flips from
 * something else to "cancelled". Notifies both client and barber.
 */
export const onAppointmentCancelled = onDocumentUpdated(
  "appointments/{aptId}",
  async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    if (!before || !after) return;
    if (before.status === "cancelled" || after.status !== "cancelled") return;

    const db = getFirestore();
    const start = after.start_time?.toDate?.();
    if (!start) return;
    const dateLabel = format(start, "EEE, MMM d 'at' HH:mm");

    const clientId: string | undefined = after.client_id;
    let clientToken: string | undefined;
    if (clientId) {
      const clientDoc = await db.collection("users").doc(clientId).get();
      clientToken = clientDoc.data()?.expo_push_token;
    }

    const barberDoc = await db.collection("barbers").doc(after.barber_id).get();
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

    if (clientId) {
      tasks.push(
        writeNotification({
          userId: clientId,
          shopId: after.shop_id,
          type: "booking_cancelled",
          title: "Booking cancelled",
          body: `${barberName} · ${dateLabel}`,
          aptId: after.apt_id ?? event.params.aptId,
          barberId: after.barber_id,
        })
      );
    }
    if (barberUserId) {
      tasks.push(
        writeNotification({
          userId: barberUserId,
          shopId: after.shop_id,
          type: "barber_cancellation",
          title: "Appointment cancelled",
          body: `${dateLabel}`,
          aptId: after.apt_id ?? event.params.aptId,
        })
      );
    }

    const pushes: Parameters<typeof sendExpoPush>[0] = [];
    if (clientToken) {
      pushes.push({
        to: clientToken,
        title: "Booking cancelled",
        body: `${barberName} · ${dateLabel}`,
        data: { apt_id: after.apt_id ?? event.params.aptId },
      });
    }
    if (barberToken) {
      pushes.push({
        to: barberToken,
        title: "Appointment cancelled",
        body: dateLabel,
        data: { apt_id: after.apt_id ?? event.params.aptId },
      });
    }
    if (pushes.length > 0) tasks.push(sendExpoPush(pushes));

    await Promise.all(tasks);
    logger.info("onAppointmentCancelled sent", {
      aptId: event.params.aptId,
      clientNotified: !!clientId,
      barberNotified: !!barberUserId,
    });
  }
);
