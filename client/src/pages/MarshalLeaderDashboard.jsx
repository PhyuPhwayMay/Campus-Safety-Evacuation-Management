import React from "react";
import MapView from "../components/MapView";
import { Link } from "react-router-dom";

const MarshalLeaderDashboard = () => {
    return (
        <div className="page">
            <h2>Marshal Leader Dashboard</h2>
            <div className="directory-header">
                <Link to='/assign-marshal'>
                Assign Marshals</Link>
            </div>
            <main className="map-wrapper">
                <MapView />
            </main>
        </div>
    )
}

export default MarshalLeaderDashboard;