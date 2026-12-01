import { https } from "firebase-functions/v2";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";

const db = getFirestore();

interface RescheduleRequest {
  apt_id: string;
  new_start_time: string; // ISO
  new_barber_id?: string; // optional — defaults to original barber
}

/**
 * Atomic reschedule: cancels the old appointment and creates a new one in the
 * same transaction. The new appointment doc has `rescheduled_from` pointing
 * back to the old apt_id. The notification triggers detect this and send
 * a "rescheduled" notification rather than a fresh "booked".
 */
export const rescheduleAppointment = https.onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new https.HttpsError("unauthenticated", "Must be signed in.");
  }

  const data = request.data as RescheduleRequest;
  if (!data.apt_id || !data.new_start_time) {
    throw new https.HttpsError(
      "invalid-argument",
      "apt_id and new_start_time are required."
    );
  }

  const oldAptRef = db.collection("appointments").doc(data.apt_id);
  const oldAptDoc = await oldAptRef.get();
  if (!oldAptDoc.exists) {
    throw new https.HttpsError("not-found", "Appointment not found.");
  }
  const oldApt = oldAptDoc.data()!;
  if (oldApt.status !== "booked") {
    throw new https.HttpsError(
      "failed-precondition",
      "Only booked appointments can be rescheduled."
    );
  }

  // Authorization: client owns it, or admin of the shop
  const userDoc = await db.collection("users").doc(uid).get();
  const userData = userDoc.data();
  const isClient = oldApt.client_id === uid;
  const isAdmin =
    userData &&
    (userData.role === "admin" || userData.role === "super_admin") &&
    userData.shop_id === oldApt.shop_id;
  if (!isClient && !isAdmin) {
    throw new https.HttpsError(
      "permission-denied",
      "You cannot reschedule this appointment."
    );
  }

  const newBarberId: string = data.new_barber_id || oldApt.barber_id;
  const newStart = new Date(data.new_start_time);

  // Recompute total duration server-side from the original service_ids (we
  // don't allow service changes during reschedule — a new booking handles that).
  const serviceIds: string[] = oldApt.service_ids ?? [];
  const serviceSnaps = await Promise.all(
    serviceIds.map((id) => db.collection("services").doc(id).get())
  );
  let totalDuration = 0;
  let maxBuffer = 0;
  for (const s of serviceSnaps) {
    if (!s.exists) continue;
    const sd = s.data()!;
    totalDuration += sd.duration_minutes || 0;
    maxBuffer = Math.max(maxBuffer, sd.buffer_minutes || 0);
  }

  const newEnd = new Date(newStart.getTime() + totalDuration * 60 * 1000);
  const newEndWithBuffer = new Date(
    newStart.getTime() + (totalDuration + maxBuffer) * 60 * 1000
  );

  const newAptRef = db.collection("appointments").doc();

  await db.runTransaction(async (tx) => {
    // Conflict check on the new slot
    const dayStart = new Date(newStart);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const existingSnap = await tx.get(
      db
        .collection("appointments")
        .where("barber_id", "==", newBarberId)
        .where("start_time", ">=", Timestamp.fromDate(dayStart))
        .where("start_time", "<", Timestamp.fromDate(dayEnd))
    );

    const conflicts = existingSnap.docs.filter((d) => {
      if (d.id === oldAptRef.id) return false; // ignore old apt itself
      const apt = d.data();
      if (apt.status === "cancelled") return false;
      const aptStart = apt.start_time.toDate().getTime();
      const aptEnd = apt.end_time.toDate().getTime();
      return (
        newStart.getTime() < aptEnd && newEndWithBuffer.getTime() > aptStart
      );
    });
    if (conflicts.length > 0) {
      throw new https.HttpsError(
        "already-exists",
        "This time slot is no longer available."
      );
    }

    const toffSnap = await tx.get(
      db
        .collection("timeOffBlocks")
        .where("barber_id", "==", newBarberId)
        .where("start_time", "<", Timestamp.fromDate(newEndWithBuffer))
        .where("end_time", ">", Timestamp.fromDate(newStart))
    );
    if (!toffSnap.empty) {
      throw new https.HttpsError(
        "already-exists",
        "Barber is unavailable during this time."
      );
    }

    // Cancel old, create new
    tx.update(oldAptRef, {
      status: "cancelled",
      cancelled_at: FieldValue.serverTimestamp(),
      cancelled_by: "system_reschedule",
    });

    tx.set(newAptRef, {
      apt_id: newAptRef.id,
      shop_id: oldApt.shop_id,
      barber_id: newBarberId,
      client_id: oldApt.client_id,
      service_ids: oldApt.service_ids,
      start_time: Timestamp.fromDate(newStart),
      end_time: Timestamp.fromDate(newEnd),
      status: "booked",
      source: oldApt.source ?? "app",
      rescheduled_from: oldAptRef.id,
      created_at: FieldValue.serverTimestamp(),
      ...(oldApt.client_name ? { client_name: oldApt.client_name } : {}),
      ...(oldApt.client_phone ? { client_phone: oldApt.client_phone } : {}),
    });
  });

  return { apt_id: newAptRef.id };
});
