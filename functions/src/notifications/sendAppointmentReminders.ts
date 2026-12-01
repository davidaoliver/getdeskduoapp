import { onSchedule } from "firebase-functions/v2/scheduler";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";
import { format } from "date-fns";
import { sendExpoPush } from "../lib/expoPush";
import { sendBookingSms, isTwilioConfigured } from "../lib/twilioSms";
import { writeNotification } from "./writeNotification";

const REMINDER_WINDOW_MINUTES = 75; // catch appointments starting in next 60–75 min

/**
 * Scheduled every 15 minutes. Finds booked appointments starting within the
 * next REMINDER_WINDOW_MINUTES that haven't been reminded yet, sends push
 * + SMS reminders, and marks `reminder_sent_at` to prevent duplicates.
 */
export const sendAppointmentReminders = onSchedule(
  {
    schedule: "every 15 minutes",
    timeZone: "Etc/UTC",
  },
  async () => {
    const db = getFirestore();
    const now = new Date();
    const windowEnd = new Date(now.getTime() + REMINDER_WINDOW_MINUTES * 60 * 1000);

    // Find appointments in the reminder window
    const snap = await db
      .collection("appointments")
      .where("status", "==", "booked")
      .where("start_time", ">=", Timestamp.fromDate(now))
      .where("start_time", "<", Timestamp.fromDate(windowEnd))
      .get();

    if (snap.empty) {
      logger.info("sendAppointmentReminders: no upcoming appointments in window");
      return;
    }

    let pushed = 0;
    let smsed = 0;
    let skipped = 0;

    for (const aptDoc of snap.docs) {
      const apt = aptDoc.data();
      if (apt.reminder_sent_at) {
        skipped++;
        continue;
      }

      const start = apt.start_time?.toDate?.();
      if (!start) continue;
      const dateLabel = format(start, "EEE, MMM d 'at' HH:mm");

      // Resolve client + barber
      const [clientDoc, barberDoc] = await Promise.all([
        apt.client_id
          ? db.collection("users").doc(apt.client_id).get()
          : Promise.resolve(null),
        db.collection("barbers").doc(apt.barber_id).get(),
      ]);
      const client = clientDoc?.data();
      const barberName = barberDoc.data()?.display_name ?? "your barber";

      // Push to client
      if (client?.expo_push_token) {
        await sendExpoPush([
          {
            to: client.expo_push_token,
            title: "Appointment reminder",
            body: `${barberName} · ${dateLabel}`,
            data: { apt_id: aptDoc.id },
          },
        ]);
        pushed++;
      }

      // SMS to client (if Twilio configured AND client has a phone)
      if (isTwilioConfigured() && (client?.phone || apt.client_phone)) {
        const to = client?.phone || apt.client_phone;
        await sendBookingSms({
          to,
          shopId: apt.shop_id,
          body: `Reminder: appointment with ${barberName} ${dateLabel}. Reply STOP to opt out.`,
        });
        smsed++;
      }

      // In-app notification (client only — barber already sees it on dashboard)
      if (apt.client_id) {
        await writeNotification({
          userId: apt.client_id,
          shopId: apt.shop_id,
          type: "booking_reminder",
          title: "Coming up soon",
          body: `${barberName} · ${dateLabel}`,
          aptId: aptDoc.id,
          barberId: apt.barber_id,
        });
      }

      // Mark sent (idempotency)
      await aptDoc.ref.update({
        reminder_sent_at: FieldValue.serverTimestamp(),
      });
    }

    logger.info("sendAppointmentReminders complete", {
      total: snap.size,
      pushed,
      smsed,
      skipped,
    });
  }
);
