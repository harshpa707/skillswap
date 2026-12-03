
import { getToken, onMessage } from "firebase/messaging";
import { getFirebaseMessaging } from "../firebase/firebase";

export const enableNotifications = async () => {
  try {
    // 1. Check browser support
    if (!("Notification" in window)) {
      throw new Error("Notifications not supported");
    }

    // 2. Request permission
    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      throw new Error("Notification permission denied");
    }

    // 3. Get Firebase Messaging
    const messaging = await getFirebaseMessaging();

    if (!messaging) {
      throw new Error("Firebase messaging not supported");
    }

    // 4. Register Service Worker
    const registration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js",
      { scope: "/" }
    );

    console.log("Service Worker registered:", registration);

    // 5. Wait until Service Worker becomes active
    const activeRegistration = await navigator.serviceWorker.ready;

    console.log(
      "Active Service Worker:",
      activeRegistration.active?.state
    );

    // 6. Generate FCM token
    const token = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: activeRegistration,
    });

    if (!token) {
      throw new Error("FCM token not generated");
    }

    console.log("FCM TOKEN:", token);

    return token;

  } catch (error) {
    console.error("FCM Error:", error);
    return null;
  }
};

export const listenForNotifications = async (callback) => {
  const messaging = await getFirebaseMessaging();

  if (!messaging) return;

  return onMessage(messaging, callback);
};
