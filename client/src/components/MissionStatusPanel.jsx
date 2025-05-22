import React, { useState } from "react";

const statusColor = {
  "Pending": "gray",
  "In Progress": "orange",
  "Help Needed": "red",
  "Completed": "green"
};

const MissionStatusPanel = ({ missions, users, routes }) => {
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const getUser = (userId) => users.find(user => user.id === userId);
  const getRoute = (routeId) => routes.find(route => route.id === routeId);

  const filtered = missions.filter((m) => {
    const user = getUser(m.userId);
    return (
      (filterRole === "all" || user?.role === filterRole) &&
      (filterStatus === "all" || m.status === filterStatus)
    );
  });

  return (
    <div>
      <h3>Live Mission Status</h3>

      {/* 🔍 Filter controls */}
      <div style={{ marginBottom: "10px", display: "flex", gap: "1rem" }}>
        <label>
          Filter by Role:
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="all">All</option>
            <option value="marshal">Marshal</option>
            <option value="warden">Warden</option>
          </select>
        </label>

        <label>
          Filter by Status:
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Help Needed">Help Needed</option>
            <option value="Completed">Completed</option>
          </select>
        </label>
      </div>

      {/* 🔔 Live help alert */}
      {filtered.some(m => m.status === "Help Needed") && (
        <div style={{ color: "red", fontWeight: "bold", fontSize: "1.1rem" }}>
          🔔 Someone needs help!
        </div>
      )}

      {/* 📋 Table */}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Route</th>
            <th>Status</th>
            <th>Started</th>
            <th>Completed</th>
            <th>Help Requested</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((mission) => {
            const user = getUser(mission.userId);
            const route = getRoute(mission.routeId);
            return (
              <tr key={mission.id}>
                <td>{user?.name || "Unknown"}</td>
                <td>{user?.role || "N/A"}</td>
                <td>{route?.name || "Unknown"}</td>
                <td style={{ color: statusColor[mission.status] || "black" }}>
                  {mission.status}
                </td>
                <td>{mission.startedAt ? new Date(mission.startedAt.toDate()).toLocaleString() : "-"}</td>
                <td>{mission.completedAt ? new Date(mission.completedAt.toDate()).toLocaleString() : "-"}</td>
                <td>{mission.helpRequestedAt ? new Date(mission.helpRequestedAt.toDate()).toLocaleString() : "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default MissionStatusPanel;
