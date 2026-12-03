
importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"
);

importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyDNcilfOsN0nyPqiGX8b7l93C6dwETqx5U",
  authDomain: "testing-54503.firebaseapp.com",
  projectId: "testing-54503",
  storageBucket: "testing-54503.firebasestorage.app",
  messagingSenderId: "1087310322743",
  appId: "1:1087310322743:web:817f75ae27fcaa31b073b2",
});



const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("Background notification:", payload);

  // FCM notification payloads are automatically displayed
  // by the browser when the app is in the background.
  if (!payload.notification) {
    const title = payload.data?.title || "SkillSwap";

    self.registration.showNotification(title, {
      body: payload.data?.body || "You have a new notification",
      icon: "/favicon.ico",
      data: {
        url: payload.data?.url || "/dashboard",
      },
    });
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = event.notification.data?.url || "/dashboard";

  event.waitUntil(clients.openWindow(url));
});
