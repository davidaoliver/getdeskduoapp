// Seeds the local Firestore + Auth emulators with a fake shop, admin user,
// barbers, services, appointments, notifications, and availability so the
// barber-mockups pipeline can render the 5-screen tour.
//
// Schema matches lib/types.ts exactly.
//
// Usage:
//   firebase emulators:start --only "auth,firestore" --project deskduo-c3982
//   node scripts/seed-emulator.mjs
//
// Idempotent — wipes the preview shop's data and reseeds.

import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const admin = require("../functions/node_modules/firebase-admin");

const PROJECT_ID = "deskduo-c3982";
const SHOP_ID = "shop_preview";
const ADMIN_EMAIL = "preview-admin@deskduo.local";
const ADMIN_PASSWORD = "preview-password-123";
const ADMIN_UID = "preview-admin-uid";

process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";

admin.initializeApp({ projectId: PROJECT_ID });
const auth = admin.auth();
const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;
const Timestamp = admin.firestore.Timestamp;

// ─── Admin auth user ──────────────────────────────────────
try { await auth.deleteUser(ADMIN_UID); } catch {}
try {
  const existing = await auth.getUserByEmail(ADMIN_EMAIL);
  await auth.deleteUser(existing.uid);
} catch {}
await auth.createUser({
  uid: ADMIN_UID,
  email: ADMIN_EMAIL,
  emailVerified: true,
  password: ADMIN_PASSWORD,
  displayName: "Preview Admin",
});
console.log(`[seed] created admin user ${ADMIN_EMAIL} (${ADMIN_UID})`);

// ─── Wipe collections ─────────────────────────────────────
async function wipe(collName) {
  const snap = await db.collection(collName).get();
  if (snap.empty) { console.log(`[seed] wiped 0 docs from /${collName}`); return; }
  const batch = db.batch();
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
  console.log(`[seed] wiped ${snap.size} docs from /${collName}`);
}
for (const c of ["shops", "users", "barbers", "services", "availability", "appointments", "notifications"]) {
  await wipe(c);
}

// ─── Helpers ──────────────────────────────────────────────
function tsAt(daysFromToday, hour, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  d.setHours(hour, minute, 0, 0);
  return Timestamp.fromDate(d);
}

// ─── Shop (Shop type) ─────────────────────────────────────
const standardHours = { open: "09:00", close: "18:00", closed: false };
const closed = { open: "00:00", close: "00:00", closed: true };
await db.collection("shops").doc(SHOP_ID).set({
  shop_id: SHOP_ID,
  owner_id: ADMIN_UID,
  name: "DeskDuo",
  address: "100 Main St, Anytown",
  phone: "(555) 010-2030",
  ai_enabled: false,
  timezone: "America/New_York",
  operating_hours: {
    0: closed,                                    // Sun
    1: standardHours,                             // Mon
    2: standardHours,                             // Tue
    3: standardHours,                             // Wed
    4: { open: "09:00", close: "19:00", closed: false }, // Thu
    5: { open: "09:00", close: "19:00", closed: false }, // Fri
    6: { open: "10:00", close: "17:00", closed: false }, // Sat
  },
  cancellation_cutoff_hours: 2,
  created_at: Timestamp.now(),
});
console.log(`[seed] shop ${SHOP_ID}`);

// ─── Admin user doc (AppUser type) ────────────────────────
await db.collection("users").doc(ADMIN_UID).set({
  uid: ADMIN_UID,
  email: ADMIN_EMAIL,
  phone: "+15550102030",
  display_name: "Preview Admin",
  role: "super_admin",
  shop_id: SHOP_ID,
  no_show_count: 0,
  created_at: Timestamp.now(),
});
console.log(`[seed] admin user doc`);

// ─── Services (Service type) ──────────────────────────────
const SERVICES = [
  { id: "svc_haircut",        name: "Haircut",            duration: 30, price: 35 },
  { id: "svc_beard",          name: "Beard Trim",         duration: 20, price: 20 },
  { id: "svc_haircut_beard",  name: "Haircut + Beard",    duration: 45, price: 50 },
  { id: "svc_lineup",         name: "Line-up",            duration: 15, price: 15 },
  { id: "svc_kids",           name: "Kids Cut",           duration: 25, price: 25 },
  { id: "svc_hot_towel",      name: "Hot Towel Shave",    duration: 30, price: 40 },
];
for (const s of SERVICES) {
  await db.collection("services").doc(s.id).set({
    service_id: s.id,
    shop_id: SHOP_ID,
    name: s.name,
    duration_minutes: s.duration,
    buffer_minutes: 0,
    price: s.price,
    active: true,
  });
}
console.log(`[seed] ${SERVICES.length} services`);

// ─── Barbers (Barber type) ────────────────────────────────
const BARBERS = [
  { id: "barber_marcus", name: "Marcus J.", offers: ["svc_haircut", "svc_haircut_beard", "svc_beard", "svc_hot_towel"] },
  { id: "barber_dre",    name: "Dre R.",    offers: ["svc_haircut", "svc_beard", "svc_lineup"] },
  { id: "barber_kai",    name: "Kai S.",    offers: ["svc_haircut", "svc_kids", "svc_lineup"] },
];
for (const b of BARBERS) {
  await db.collection("barbers").doc(b.id).set({
    barber_id: b.id,
    shop_id: SHOP_ID,
    user_id: `user_${b.id}`,
    display_name: b.name,
    bio: "",
    photo_url: "",
    services_offered: b.offers,
    active: true,
  });
}
console.log(`[seed] ${BARBERS.length} barbers`);

// ─── Availability (Availability type, day_of_week is number) ───
let availCount = 0;
for (const b of BARBERS) {
  for (let day = 1; day <= 6; day++) { // Mon-Sat
    const id = `${b.id}_${day}`;
    await db.collection("availability").doc(id).set({
      availability_id: id,
      barber_id: b.id,
      shop_id: SHOP_ID,
      day_of_week: day,
      start_time: "09:00",
      end_time: "18:00",
    });
    availCount++;
  }
}
console.log(`[seed] ${availCount} availability windows`);

// ─── Appointments (Appointment type) ──────────────────────
// status "booked" matches the dashboard filter. Each apt has a service_ids array.
const APPTS = [
  { start: tsAt(0,  9, 30), end: tsAt(0, 10,  0), client: "Anthony G.",  services: ["svc_haircut"],                  barber: "barber_marcus" },
  { start: tsAt(0, 10, 30), end: tsAt(0, 11,  0), client: "Jordan P.",   services: ["svc_beard"],                    barber: "barber_dre" },
  { start: tsAt(0, 11,  0), end: tsAt(0, 11, 45), client: "Mike S.",     services: ["svc_haircut_beard"],            barber: "barber_marcus" },
  { start: tsAt(0, 13,  0), end: tsAt(0, 13, 30), client: "Devon L.",    services: ["svc_haircut"],                  barber: "barber_kai" },
  { start: tsAt(0, 14, 30), end: tsAt(0, 14, 45), client: "Sam W.",      services: ["svc_lineup"],                   barber: "barber_dre" },
  { start: tsAt(0, 16,  0), end: tsAt(0, 16, 30), client: "Chris M.",    services: ["svc_haircut"],                  barber: "barber_marcus" },
  { start: tsAt(1, 10,  0), end: tsAt(1, 10, 30), client: "Tyler R.",    services: ["svc_haircut"],                  barber: "barber_dre" },
  { start: tsAt(1, 14,  0), end: tsAt(1, 14, 30), client: "Brandon F.",  services: ["svc_hot_towel"],                barber: "barber_marcus" },
  { start: tsAt(2,  9,  0), end: tsAt(2,  9, 30), client: "Ethan B.",    services: ["svc_haircut"],                  barber: "barber_kai" },
];
for (let i = 0; i < APPTS.length; i++) {
  const a = APPTS[i];
  const id = `appt_${i + 1}`;
  await db.collection("appointments").doc(id).set({
    apt_id: id,
    shop_id: SHOP_ID,
    barber_id: a.barber,
    client_id: `walk_in_${i + 1}`,
    service_ids: a.services,
    start_time: a.start,
    end_time: a.end,
    status: "booked",
    source: "app",
    client_name: a.client,
    created_at: Timestamp.now(),
  });
}
console.log(`[seed] ${APPTS.length} appointments`);

// ─── Notifications (AppNotification type) ─────────────────
const NOTIFS = [
  { type: "booking_confirmed", title: "New booking",         body: "Anthony G. booked a Haircut for today 9:30 AM",       mins_ago: 25 },
  { type: "booking_confirmed", title: "New booking",         body: "Jordan P. booked a Beard Trim for today 10:30 AM",    mins_ago: 90 },
  { type: "booking_cancelled", title: "Booking cancelled",   body: "Lewis K. cancelled their Haircut tomorrow at 3 PM",   mins_ago: 180 },
  { type: "booking_confirmed", title: "New booking",         body: "Tyler R. booked a Haircut for tomorrow 10 AM",        mins_ago: 360 },
  { type: "booking_reminder",  title: "Reminder",            body: "5 appointments today — first one at 9:30 AM",         mins_ago: 1440 },
];
for (let i = 0; i < NOTIFS.length; i++) {
  const n = NOTIFS[i];
  const createdAt = new Date(Date.now() - n.mins_ago * 60_000);
  const id = `notif_${i + 1}`;
  await db.collection("notifications").doc(id).set({
    notification_id: id,
    user_id: ADMIN_UID,
    shop_id: SHOP_ID,
    type: n.type,
    title: n.title,
    body: n.body,
    ...(i > 1 ? { read_at: Timestamp.fromDate(new Date(createdAt.getTime() + 5 * 60_000)) } : {}),
    created_at: Timestamp.fromDate(createdAt),
  });
}
console.log(`[seed] ${NOTIFS.length} notifications`);

console.log(`[seed] DONE. Admin: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD} / uid=${ADMIN_UID}`);
process.exit(0);
