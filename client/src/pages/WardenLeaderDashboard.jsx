import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/routeService";
import MapView from "../components/MapView";

const WardenLeaderDashboard = () => {
  const navigate = useNavigate();

  const [wardens, setWardens] = useState([]);   
  const [sectors, setSectors] = useState([]);   
  const [missions, setMissions] = useState([]); 


  useEffect(() => {
    return onSnapshot(collection(db, "users"), (s) => {
      const all = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      setWardens(all.filter((u) => (u.role || "").toLowerCase() === "warden"));
    });
  }, []);

  useEffect(() => {
    return onSnapshot(collection(db, "sectors"), (s) => {
      setSectors(s.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }, []);

  // showinng live missions
  useEffect(() => {
    return onSnapshot(collection(db, "warden_missions"), (s) => {
      setMissions(s.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const sectorById = useMemo(() => {
    const m = new Map();
    sectors.forEach((s) => m.set(s.id, s));
    return m;
  }, [sectors]);

  
  const missionByKey = useMemo(() => {
    const map = new Map();
    missions.forEach((m) => {
      const sectorKey = m.sectorId || m.routeId; //fallback
      if (!m.userId || !sectorKey) return;
      map.set(`${m.userId}:${sectorKey}`, m);
    });
    return map;
  }, [missions]);

  const rows = useMemo(() => {
    return wardens.map((w) => {
      const sector = w.assignedRoute ? sectorById.get(w.assignedRoute) : null;
      const mission = missionByKey.get(`${w.id}:${w.assignedRoute}`);
      const status = mission?.status || (w.assignedRoute ? "Pending" : "Not Assigned");
      return {
        wardenId: w.id,
        name: w.name || "(No name)",
        sectorName: sector?.name || (w.assignedRoute ? "(Unknown sector)" : "—"),
        status,
        completedAt: mission?.completedAt,
      };
    });
  }, [wardens, sectorById, missionByKey]);

  const statusColor = (s) => {
    if (s === "Completed") return "#16a34a";
    if (s === "In Progress") return "#2563eb";
    if (s === "Help Needed") return "#dc2626";
    if (s === "Pending") return "#f59e0b";
    return "#6b7280";
  };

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
              {rows.map((r) => (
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
