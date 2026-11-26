import { useEffect, useMemo, useState } from "react";
import DashboardPageLayout from "../components/DashboardPageLayout";
import {
  deleteSkillRequest,
  getPendingReceivedRequests,
  matchesRequestAccount,
  readCurrentUser,
  readSkillRequests,
  updateSkillRequestStatus,
} from "../utils/skillRequests";

function Requests() {
  const [requests, setRequests] = useState(readSkillRequests);
  const [currentUser, setCurrentUser] = useState(readCurrentUser);

  useEffect(() => {
    const refreshRequests = () => {
      setRequests(readSkillRequests());
      setCurrentUser(readCurrentUser());
    };

    window.addEventListener("storage", refreshRequests);
    window.addEventListener("authChange", refreshRequests);
    window.addEventListener("skillRequestsChange", refreshRequests);

    return () => {
      window.removeEventListener("storage", refreshRequests);
      window.removeEventListener("authChange", refreshRequests);
      window.removeEventListener("skillRequestsChange", refreshRequests);
    };
  }, []);

  const receivedRequests = useMemo(
    () => getPendingReceivedRequests(requests, currentUser),
    [currentUser, requests]
  );

  const sentRequests = useMemo(
    () =>
      requests.filter(
        (request) =>
          request.status === "Pending" &&
          matchesRequestAccount(request.from, currentUser)
      ),
    [currentUser, requests]
  );

  const updateRequest = (id, status) => {
    try {
      setRequests(updateSkillRequestStatus(id, status));
      window.dispatchEvent(new Event("skillRequestsChange"));
    } catch (error) {
      console.error("Unable to update skill request:", error);
      alert("The request status could not be updated. Please try again.");
    }
  };

  const removeRequest = (id) => {
    try {
      setRequests(deleteSkillRequest(id));
      window.dispatchEvent(new Event("skillRequestsChange"));
    } catch (error) {
      console.error("Unable to delete skill request:", error);
      alert("The request could not be deleted. Please try again.");
    }
  };

  return (
    <DashboardPageLayout title="Requests">
      <section className="dashboard-panel">
        <div className="panel-header">
          <h5>Received Requests</h5>
          <span>{receivedRequests.length} Requests</span>
        </div>

        {receivedRequests.length > 0 ? (
          receivedRequests.map((request) => (
            <div
              key={request.id}
              className="d-flex flex-wrap justify-content-between align-items-center gap-3 border-bottom py-3"
            >
              <div>
                <h6 className="mb-1">
                  {request.from?.name || "SkillSwap Member"}
                </h6>
                <small>Wants to exchange: {request.skill}</small>
                <p className="mb-0 mt-1">
                  Status: <strong>Pending</strong>
                </p>
              </div>

              <div className="d-flex gap-2">
                <button
                  className="btn btn-success btn-sm"
                  onClick={() => updateRequest(request.id, "Accepted")}
                >
                  Accept
                </button>
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => removeRequest(request.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>No received requests yet.</p>
        )}

        <div className="panel-header mt-4">
          <h5>Sent Requests</h5>
          <span>{sentRequests.length} Requests</span>
        </div>

        {sentRequests.length > 0 ? (
          sentRequests.map((request) => (
            <div
              key={request.id}
              className="d-flex flex-wrap justify-content-between align-items-center gap-3 border-bottom py-3"
            >
              <div>
                <h6 className="mb-1">
                  {request.to?.name || "SkillSwap Member"}
                </h6>
                <small>Request sent for: {request.skill}</small>
                <p className="mb-0 mt-1">
                  Status: <strong>{request.status}</strong>
                </p>
              </div>
              <div className="d-flex gap-2">
                {request.status === "Pending" && (
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => updateRequest(request.id, "Accepted")}
                  >
                    Accept
                  </button>
                )}
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => removeRequest(request.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>No sent requests yet.</p>
        )}
      </section>
    </DashboardPageLayout>
  );
}

export default Requests;
