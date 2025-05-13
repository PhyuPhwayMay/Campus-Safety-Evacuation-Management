import React from "react";
import MapView from "../components/MapView";
import { Link } from "react-router-dom";

const MarshalLeaderDashboard = () => {
    return (
        <div>
            <h2>Marshal Leader Dashboard</h2>
            <Link to='/assign-marshal'>
                Assign Marshals</Link>
            <main className="map-wrapper">
                <MapView />
            </main>
        </div>
    )
}

export default MarshalLeaderDashboard;