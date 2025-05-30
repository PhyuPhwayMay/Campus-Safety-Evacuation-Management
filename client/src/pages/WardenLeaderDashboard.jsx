import React from "react";
import MapView from "../components/MapView";
import { Link } from "react-router-dom";

const WardenLeaderDashboard = () => {
  return (
    <div className="page">
      <h2>Warden Leader Dashboard</h2>
      <div className="directory-header">
        <Link to='/assign-warden'>Assign Wardens</Link>
        <Link to='/manage-warden'>Wardens List</Link>
        <Link to='/manage-sectors'>Manage Sectors</Link>

      </div>
      <main className="map-wrapper">
        <MapView />
      </main>
    </div>
  );
};

export default WardenLeaderDashboard;
