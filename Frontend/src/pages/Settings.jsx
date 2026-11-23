import { useState } from "react";
import Swal from "sweetalert2";
import DashboardPageLayout from "../components/DashboardPageLayout";

function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(false);

  const saveSettings = () => {
    localStorage.setItem(
      "userSettings",
      JSON.stringify({ notifications, emailUpdates })
    );

    Swal.fire({
      icon: "success",
      title: "Settings Saved!",
      text: "Your preferences have been saved.",
      confirmButtonColor: "#ff6900",
    });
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
        >
          Save Settings
        </button>
      </section>
    </DashboardPageLayout>
  );
}

export default Settings;