import React, { useState } from "react";
import MapView from "../components/MapView";
import { Link } from "react-router-dom";

const MarshalLeaderDashboard = () => {
    const [is3DView, setIs3DView] = useState(false);
    const toggleView = () => {
        setIs3DView(!is3DView);
    }
    return (
        <div className="page">
            <h2>Marshal Leader Dashboard</h2>
            <div className="directory-header">
                <Link to='/assign-marshal'>Assign Marshals</Link>
                <Link to='/manage-marshal'>Marshals List</Link>
                <button onClick={toggleView} style={{
                    padding: "0.5rem 1rem",
                    backgroundColor: is3DView ? "#007bff" : "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer"
                }}>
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