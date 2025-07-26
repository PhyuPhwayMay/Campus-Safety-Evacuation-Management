import React from 'react';

const ManageWardenTable = ({ sectors = [], wardens = [], missions = [] }) => {
  const getSectorName = (sectorId) => {
    if (!sectors || sectors.length === 0 || !sectorId) return "None";
    const sector = sectors.find(s => s.id === sectorId);
    return sector ? `${sector.name} (Level ${sector.level || "All"})` : "None";
  };

  const getMissionStatus = (userId, sectorId) => {
    const mission = missions.find(m => m.userId === userId && m.routeId === sectorId);
    if (!mission) return "Not Assigned";
    if (mission.status === "Pending") return "Assigned";
    return mission.status;
  };

  const setStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "green";
      case "In Progress":
        return "orange";
      case "Help Needed":
        return "blue";
      case "Assigned":
        return "purple";
      case "Pending":
        return "red";
      default:
        return "gray";
    }
  };

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Assigned Sector</th>
          <th>Progress Status</th>
        </tr>
      </thead>
      <tbody>
        {wardens?.map((warden) => {
          const sectorName = getSectorName(warden.assignedRoute);
          const status = getMissionStatus(warden.id, warden.assignedRoute);
          return (
            <tr key={warden.id}>
              <td>{warden.name}</td>
              <td>{warden.email}</td>
              <td>{sectorName}</td>
              <td style={{ color: setStatusColor(status) }}>{status}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default ManageWardenTable;
