import { initializeApp } from "firebase-admin/app";

initializeApp();

export { onUserSignIn } from "./auth/onUserCreate";
export { sendPhoneOtp, verifyPhoneOtp } from "./auth/phoneOtp";
export { createShop } from "./shops/createShop";
export { checkAvailability } from "./booking/checkAvailability";
export { bookAppointment } from "./booking/bookAppointment";
export { cancelAppointment } from "./booking/cancelAppointment";
export { rescheduleAppointment } from "./booking/rescheduleAppointment";
export { onAppointmentBooked } from "./notifications/onAppointmentBooked";
export { onAppointmentCancelled } from "./notifications/onAppointmentCancelled";
export { sendAppointmentReminders } from "./notifications/sendAppointmentReminders";
