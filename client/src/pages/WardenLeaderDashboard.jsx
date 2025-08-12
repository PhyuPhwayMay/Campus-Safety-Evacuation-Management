import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/routeService";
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

      <section style={{ padding: "1rem" }}>
        <h3>Warden Missions (live)</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "8px" }}>Warden</th>
                <th style={{ textAlign: "left", padding: "8px" }}>Sector</th>
                <th style={{ textAlign: "left", padding: "8px" }}>Status</th>
                <th style={{ textAlign: "left", padding: "8px" }}>Completed At</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.wardenId}>
                  <td style={{ padding: "8px", borderTop: "1px solid #e5e7eb" }}>{r.name}</td>
                  <td style={{ padding: "8px", borderTop: "1px solid #e5e7eb" }}>{r.sectorName}</td>
                  <td style={{ padding: "8px", borderTop: "1px solid #e5e7eb", color: statusColor(r.status), fontWeight: 600 }}>
                    {r.status}
                  </td>
                  <td style={{ padding: "8px", borderTop: "1px solid #e5e7eb" }}>
                    {r.completedAt
                      ? (r.completedAt.seconds
                          ? new Date(r.completedAt.seconds * 1000).toLocaleString()
                          : new Date(r.completedAt).toLocaleString())
                      : "—"}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={4} style={{ padding: "8px" }}>No wardens found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default WardenLeaderDashboard;
