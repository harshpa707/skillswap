
  /* global importScripts, firebase, clients */

  importScripts(
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js"
  );

  importScripts(
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js"
  );

  const config = Object.fromEntries(new URL(self.location.href).searchParams);
  if (
    !config.apiKey ||
    !config.projectId ||
    !config.messagingSenderId ||
    !config.appId
  ) {
    throw new Error("Firebase web configuration is missing.");
  }

  firebase.initializeApp(config);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    if (!payload.notification) {
      self.registration.showNotification(payload.data?.title || "SkillSwap", {
        body: payload.data?.body || "You have a new notification",
        icon: "/favicon.svg",
        data: { url: payload.data?.url || "/dashboard" },
      });
    }
  });

  self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    const target = new URL(
      event.notification.data?.url || "/dashboard",
      self.location.origin
    );
    if (target.origin !== self.location.origin) return;

    event.waitUntil(
      clients.matchAll({ type: "window", includeUncontrolled: true }).then(
        (windowClients) => {
          const client = windowClients.find(
            (windowClient) => new URL(windowClient.url).origin === target.origin
          );
          if (client) {
            client.navigate(target.href);
            return client.focus();
          }
          return clients.openWindow(target.href);
        }
      )
    );
  });
