
import { deleteToken, getToken, onMessage } from "firebase/messaging";
import api from "./api";
import { firebaseConfig, getFirebaseMessaging } from "../firebase/firebase";

export const enableNotifications = async () => {
  if (!("Notification" in window) || !("serviceWorker" in navigator)) {
    throw new Error("This browser does not support push notifications.");
  }

  if (!import.meta.env.VITE_FIREBASE_VAPID_KEY) {
    throw new Error("VITE_FIREBASE_VAPID_KEY is not configured.");
  }

  const messaging = await getFirebaseMessaging();
  if (!messaging) {
    throw new Error("Firebase Messaging is not configured or supported.");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Notification permission was not granted.");
  }

  const serviceWorkerUrl = new URL(
    "/firebase-messaging-sw.js",
    window.location.origin
  );
  Object.entries(firebaseConfig).forEach(([key, value]) => {
    if (value) serviceWorkerUrl.searchParams.set(key, value);
  });

  const registration = await navigator.serviceWorker.register(
    serviceWorkerUrl,
    { scope: "/" }
  );
  await navigator.serviceWorker.ready;

  const token = await getToken(messaging, {
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
  if (!token) {
    throw new Error("Firebase did not return a registration token.");
  }

  await api.post("/notifications/save-token", { fcmToken: token });
  return token;
};

export const disableNotifications = async () => {
  if (
    !import.meta.env.VITE_FIREBASE_VAPID_KEY ||
    !("Notification" in window) ||
    Notification.permission !== "granted" ||
    !("serviceWorker" in navigator)
  ) {
    return;
  }

  const messaging = await getFirebaseMessaging();
  if (!messaging) return;

  const registration = await navigator.serviceWorker.getRegistration("/");
  if (!registration) return;

  const token = await getToken(messaging, {
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
  if (!token) return;

  await api.delete("/notifications/remove-token", {
    data: { fcmToken: token },
  });
  await deleteToken(messaging);
};

export const listenForNotifications = async (callback) => {
  const messaging = await getFirebaseMessaging();

  if (!messaging) return () => {};

  return onMessage(messaging, callback);
};
