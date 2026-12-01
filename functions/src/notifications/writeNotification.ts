import { getFirestore, FieldValue } from "firebase-admin/firestore";

export type NotificationType =
  | "booking_confirmed"
  | "booking_cancelled"
  | "booking_reminder"
  | "booking_rescheduled"
  | "barber_new_booking"
  | "barber_cancellation"
  | "barber_reschedule";

export interface WriteNotifInput {
  userId: string;
  shopId: string;
  type: NotificationType;
  title: string;
  body: string;
  aptId?: string;
  barberId?: string;
}

/**
 * Persist a notification doc that the in-app screen will render.
 * Returns the new doc id.
 */
export async function writeNotification(input: WriteNotifInput): Promise<string> {
  const db = getFirestore();
  const ref = db.collection("notifications").doc();
  const data: Record<string, unknown> = {
    notification_id: ref.id,
    user_id: input.userId,
    shop_id: input.shopId,
    type: input.type,
    title: input.title,
    body: input.body,
    created_at: FieldValue.serverTimestamp(),
  };
  if (input.aptId || input.barberId) {
    data.data = {
      ...(input.aptId ? { apt_id: input.aptId } : {}),
      ...(input.barberId ? { barber_id: input.barberId } : {}),
    };
  }
  await ref.set(data);
  return ref.id;
}
