import React from "react";
import MapView from "../components/MapView";
import { Link, useNavigate } from "react-router-dom";

const WardenLeaderDashboard = () => {
  const navigate = useNavigate();
  return (
    <div className="page">
                  <div className="directory-header">
                <h2 style={{ padding: "1rem" }}>Warden Leader Dashboard</h2>
                <button onClick={() => navigate("/assign-warden")}>Assign Wardens</button>
                <button onClick={() => navigate("/manage-warden")}>Wardens List</button>
            </div>
      <main className="map-wrapper">
        <MapView />
      </main>
    </div>
  );
};

export default WardenLeaderDashboard;
