import { useState } from "react";
import Swal from "sweetalert2";
import DashboardPageLayout from "../components/DashboardPageLayout";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";

function Settings() {
  const { user, setUser } = useAuth();
  const [notifications, setNotifications] = useState(
    user.settings?.notifications ?? true
  );
  const [emailUpdates, setEmailUpdates] = useState(
    user.settings?.emailUpdates ?? false
  );
  const [saving, setSaving] = useState(false);

  const saveSettings = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch("/users/me/settings", {
        notifications,
        emailUpdates,
      });
      setUser(data.user);
      await Swal.fire({
        icon: "success",
        title: "Settings Saved!",
        text: "Your preferences have been saved.",
        confirmButtonColor: "#ff6900",
      });
    } catch (error) {
      console.error("Unable to save settings:", error);
      await Swal.fire({
        icon: "error",
        title: "Settings Not Saved",
        text:
          error.response?.data?.message ||
          "Unable to save your preferences. Please try again.",
        confirmButtonColor: "#ff6900",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardPageLayout title="Settings">
      <section className="dashboard-panel">
        <h5 className="mb-4">Account Settings</h5>

        <div className="d-flex justify-content-between align-items-center border-bottom py-3">
          <div>
            <h6>Push Notifications</h6>
            <small>Receive notifications about skill requests.</small>
          </div>

          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => setNotifications(e.target.checked)}
          />
        </div>

        <div className="d-flex justify-content-between align-items-center border-bottom py-3">
          <div>
            <h6>Email Updates</h6>
            <small>Receive updates through email.</small>
          </div>

          <input
            type="checkbox"
            checked={emailUpdates}
            onChange={(e) => setEmailUpdates(e.target.checked)}
          />
        </div>

        <button
          className="btn btn-primary mt-4"
          onClick={saveSettings}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </section>
    </DashboardPageLayout>
  );
}

export default Settings;