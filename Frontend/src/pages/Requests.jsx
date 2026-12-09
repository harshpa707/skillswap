import { useEffect, useMemo, useState } from "react";
import DashboardPageLayout from "../components/DashboardPageLayout";
import { useSiteContent } from "../content/siteContentState";
import {
  getPendingReceivedRequests,
  matchesRequestAccount,
} from "../utils/skillRequests";
import { useAuth } from "../auth/useAuth";
import api from "../services/api";

function Requests() {
  const content = useSiteContent();
  const { user: currentUser } = useAuth();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    api.get("/requests")
      .then(({ data }) => {
        if (!ignore) setRequests(data.requests);
      })
      .catch((requestError) => {
        console.error("Unable to load skill requests:", requestError);
        if (!ignore) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your requests."
          );
        }
      });

    return () => {
      ignore = true;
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

  const updateRequest = async (id, status) => {
    try {
      const { data } = await api.patch(`/requests/${id}`, { status });
      setRequests((current) =>
        current.map((request) =>
          request.id === id ? data.request : request
        )
      );
    } catch (error) {
      console.error("Unable to update skill request:", error);
      alert("The request status could not be updated. Please try again.");
    }
  };

  const removeRequest = async (id) => {
    try {
      await api.delete(`/requests/${id}`);
      setRequests((current) => current.filter((request) => request.id !== id));
    } catch (error) {
      console.error("Unable to delete skill request:", error);
      alert("The request could not be deleted. Please try again.");
    }
  };

  return (
    <DashboardPageLayout title="Requests">
      <section className="dashboard-panel">
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <div className="panel-header">
          <h5>{content.requests_received_heading ?? "Received Requests"}</h5>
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
          <h5>{content.requests_sent_heading ?? "Sent Requests"}</h5>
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
