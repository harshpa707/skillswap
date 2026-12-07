
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

const firebaseConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
};

const isConfigured = Object.values(firebaseConfig).every(
  (value) => typeof value === "string" && value.trim()
);

const app = isConfigured
  ? getApps().find((existingApp) => existingApp.name === "[DEFAULT]") ||
    initializeApp({
      credential: cert(firebaseConfig),
      projectId: firebaseConfig.projectId,
    })
  : null;

export const getFirebaseMessaging = () =>
  app ? getMessaging(app) : null;
