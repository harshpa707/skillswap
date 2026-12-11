
import { useState } from "react";
import Swal from "sweetalert2";
import DashboardPageLayout from "../components/DashboardPageLayout";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";
import { useSiteContent } from "../content/siteContentState";
import {
  disableNotifications,
  enableNotifications,
} from "../services/notificationService";

function Settings() {
  const content = useSiteContent();
  const { user, setUser } = useAuth();

  const [notifications, setNotifications] = useState(
    user?.settings?.notifications ?? true
  );

  const [emailUpdates, setEmailUpdates] = useState(
    user?.settings?.emailUpdates ?? false
  );

  const [saving, setSaving] = useState(false);
  const [testingNotification, setTestingNotification] = useState(false);

  const saveSettings = async () => {
    setSaving(true);

    try {
      // Step 1: Enable browser push notifications
      if (notifications) {
        await enableNotifications();
      }

      // Step 2: Save preferences in MongoDB through backend API
      const { data } = await api.patch("/users/me/settings", {
        notifications,
        emailUpdates,
      });

      setUser(data.user);

      // Step 3: Remove FCM token if notifications are disabled
      if (!notifications) {
        try {
          await disableNotifications();
        } catch (error) {
          console.error("Unable to remove FCM token:", error);

          await Swal.fire({
            icon: "warning",
            title: "Settings Saved",
            text:
              "Your settings were saved, but this device's push token could not be removed.",
            confirmButtonColor: "#ff6900",
          });

          return;
        }
      }

      // Step 4: Show success message
      await Swal.fire({
        icon: "success",
        title: "Settings Saved!",
        text: "Your preferences have been saved successfully.",
        confirmButtonColor: "#ff6900",
      });
    } catch (error) {
      console.error("Unable to save settings:", error);

      await Swal.fire({
        icon: "error",
        title: "Settings Not Saved",
        text:
          error.message ||
          error.response?.data?.message ||
          "Unable to save your preferences. Please try again.",
        confirmButtonColor: "#ff6900",
      });
    } finally {
      setSaving(false);
    }
  };

  const sendTestNotification = async () => {
    setTestingNotification(true);

    try {
      const { data } = await api.post("/notifications/send-test");
      if (!data.successCount) {
        throw new Error(
          data.failureCount
            ? "Firebase could not deliver the test notification."
            : "No active push token was found for this account."
        );
      }

      await Swal.fire({
        icon: "success",
        title: "Test Notification Sent",
        text: "Check this browser or device for the notification.",
        confirmButtonColor: "#ff6900",
      });
    } catch (error) {
      console.error("Unable to send test notification:", error);

      await Swal.fire({
        icon: "error",
        title: "Test Notification Failed",
        text:
          error.response?.data?.message ||
          error.message ||
          "Unable to send a test notification.",
        confirmButtonColor: "#ff6900",
      });
    } finally {
      setTestingNotification(false);
    }
  };

  return (
    <DashboardPageLayout title="Settings">
      <section className="dashboard-panel">
        <h5 className="mb-4">
          {content.settings_section_heading ?? "Account Settings"}
        </h5>

        {/* Push Notifications */}
        <div className="d-flex justify-content-between align-items-center border-bottom py-3">
          <div>
            <h6>Push Notifications</h6>
            <small>
              Receive push alerts for requests and messages.
            </small>
          </div>

          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => setNotifications(e.target.checked)}
            disabled={saving}
          />
        </div>

        <p className="text-muted small mt-3">
          Push notifications require browser permission and a secure
          connection (HTTPS or localhost).
        </p>

        {/* Email Updates */}
        <div className="d-flex justify-content-between align-items-center border-bottom py-3">
          <div>
            <h6>Email Updates</h6>
            <small>Receive updates through email.</small>
          </div>

          <input
            type="checkbox"
            checked={emailUpdates}
            onChange={(e) => setEmailUpdates(e.target.checked)}
            disabled={saving}
          />
        </div>

        {/* Save Button */}
        <button
          className="btn btn-primary mt-4"
          onClick={saveSettings}
          disabled={saving || testingNotification}
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>

        {notifications && (
          <button
            className="btn btn-outline-primary mt-4 ms-2"
            onClick={sendTestNotification}
            disabled={
              saving ||
              testingNotification ||
              user?.settings?.notifications !== true
            }
          >
            {testingNotification ? "Sending..." : "Send Test Notification"}
          </button>
        )}
      </section>
    </DashboardPageLayout>
  );
}

export default Settings;
