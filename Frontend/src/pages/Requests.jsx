import { useState } from "react";
import DashboardPageLayout from "../components/DashboardPageLayout";

function Requests() {
  const [requests, setRequests] = useState([
    { id: 1, name: "Rahul Sharma", skill: "React", status: "Pending" },
    { id: 2, name: "Priya Patel", skill: "UI/UX Design", status: "Pending" },
    { id: 3, name: "Aman Verma", skill: "JavaScript", status: "Pending" },
  ]);

  const updateRequest = (id, status) => {
    setRequests((prev) =>
      prev.map((request) =>
        request.id === id ? { ...request, status } : request
      )
    );
  };

  return (
    <DashboardPageLayout title="Requests">
      <section className="dashboard-panel">
        <div className="panel-header">
          <h5>Skill Exchange Requests</h5>
          <span>{requests.length} Requests</span>
        </div>

        {requests.length > 0 ? (
          requests.map((request) => (
            <div
              key={request.id}
              className="d-flex flex-wrap justify-content-between align-items-center gap-3 border-bottom py-3"
            >
              <div>
                <h6 className="mb-1">{request.name}</h6>
                <small>Wants to exchange: {request.skill}</small>
                <p className="mb-0 mt-1">
                  Status: <strong>{request.status}</strong>
                </p>
              </div>

              {request.status === "Pending" && (
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => updateRequest(request.id, "Accepted")}
                  >
                    Accept
                  </button>

                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => updateRequest(request.id, "Rejected")}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <p>No requests available.</p>
        )}
      </section>
    </DashboardPageLayout>
  );
}

export default Requests;