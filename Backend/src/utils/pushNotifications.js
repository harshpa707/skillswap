import { getFirebaseMessaging } from "../config/firebaseAdmin.js";
import { modelForRole } from "./accounts.js";
import { isUserOnline } from "../sockets/sockets.js";

const invalidTokenErrors = new Set([
  "messaging/invalid-registration-token",
  "messaging/registration-token-not-registered",
]);

export async function sendPushToAccount(
  account,
  { title, body, url, type = "general", eventId }
) {
  const messaging = getFirebaseMessaging();
  if (!messaging) {
    throw new Error("Firebase Admin credentials are not configured.");
  }

  const tokens = [...new Set(account.fcmTokens || [])];
  if (account.settings?.notifications === false || tokens.length === 0) {
    return { successCount: 0, failureCount: 0 };  
  }

  const link = new URL(
    url,
    process.env.CLIENT_URL || "http://localhost:5173"
  ).toString();
  const data = { url, type };
  if (eventId) data.eventId = eventId;
  let successCount = 0;
  let failureCount = 0;
  const invalidTokens = [];

  for (let offset = 0; offset < tokens.length; offset += 500) {
    const batch = tokens.slice(offset, offset + 500);
    const response = await messaging.sendEachForMulticast({
      tokens: batch,
      notification: { title, body },
      data,
      webpush: { fcmOptions: { link } },
    });

    successCount += response.successCount;
    failureCount += response.failureCount;
    response.responses.forEach((result, index) => {
      if (!result.success) {
        const errorCode = result.error?.code;
        const errorMessage = result.error?.message;

        console.error("FCM Delivery Error:", {
          tokenIndex: offset + index,
          errorCode,
          errorMessage,
        });

        if (invalidTokenErrors.has(errorCode)) {
          invalidTokens.push(batch[index]);
        }
      }
    });
  }

  if (invalidTokens.length > 0) {
    const Model = modelForRole(account.role);
    if (!Model) {
      throw new Error(`Unsupported notification account role: ${account.role}`);
    }

    await Model.updateOne(
      { _id: account._id },
      { $pull: { fcmTokens: { $in: invalidTokens } } }
    );
  }

  if (failureCount > 0) {
    console.error(`Firebase push delivery failed for ${failureCount} token(s).`);
  }

  return { successCount, failureCount };
}

export async function notifyUser({
  id,
  role,
  title,
  body,
  url,
  type = "general",
  eventId,
}) {
  try {
    const Model = modelForRole(role);
    if (!Model) {
      throw new Error(`Unsupported notification recipient role: ${role}`);
    }

    const account = await Model.findById(id).select("role fcmTokens settings");
    if (!account) return;

    if (
      account.settings?.notifications !== false &&
      isUserOnline(id, role)
    ) {
      return;
    }

    await sendPushToAccount(account, { title, body, url, type, eventId });
  } catch (error) {
    console.error("Unable to deliver push notification:", error);
  }
}
