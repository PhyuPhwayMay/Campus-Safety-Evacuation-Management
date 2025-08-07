import React from "react";
import MapView from "../components/MapView";
import { Link } from "react-router-dom";

const WardenLeaderDashboard = () => {
  return (
    <div className="page">
                  <h2>Warden Leader Dashboard</h2>
                <div className="directory-header">
                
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
