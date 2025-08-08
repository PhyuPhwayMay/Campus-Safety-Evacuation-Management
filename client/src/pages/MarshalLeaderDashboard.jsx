import React, { useState } from "react";
import MapView from "../components/MapView";
import { Link, useNavigate } from "react-router-dom";

const MarshalLeaderDashboard = () => {
    const [is3DView, setIs3DView] = useState(false);
    const navigate = useNavigate();
    const toggleView = () => {
        setIs3DView(!is3DView);
    }
    return (
        <div className="page">
            <div className="directory-header">
                <h2 style={{ padding: "1rem" }}>Marshal Leader Dashboard</h2>
                <button onClick={() => navigate("/assign-marshal")}>Assign Marshals</button>
                <button onClick={() => navigate("/manage-marshal")}>Marshals List</button>
                <button className="toggle-view-button" onClick={toggleView}>
                    {is3DView ? "Switch to 2D View" : "Switch to 3D View"}
                </button>
            </div>

            <main className="map-wrapper">
                <MapView
                    enabled3D={is3DView} />
            </main>
        </div>
    )
}

export default MarshalLeaderDashboard;