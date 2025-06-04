import React, { useState } from 'react';

const WardenAssignTable = ({ sectors, users, onAssign, onUnassign }) => {
  const [selectedWarden, setSelectedWarden] = useState({});

  const getWardenName = (uid) => {
    const user = users.find(u => u.id === uid);
    return user?.name || uid;
  };

  const isAssigned = (sector, userId) => {
    return sector.assignedWarden?.includes(userId);
  };

  return (
    <table>
      <thead>
        <tr>
          <th>Sector / Block</th>
          <th>Level</th>
          <th>Assigned Wardens</th>
          <th>Assign</th>
        </tr>
      </thead>
      <tbody>
        {sectors.map(sector => (
          <tr key={sector.id}>
            <td>{sector.name}</td>
            <td>{sector.level}</td>
            <td>
              {(sector.assignedWarden || [])
                .map(uid => getWardenName(uid)).join(', ') || "None"}
            </td>
            <td>
              {sector.assignedWarden?.length > 0 ? (
                sector.assignedWarden.map(uid => (
                  <div key={uid} style={{ marginBottom: "8px" }}>
                    <button onClick={() => onUnassign(sector.id, uid)}>Unassign</button>
                  </div>
                ))
              ) : (
                <>
                  <select
                    value={selectedWarden[sector.id] || ''}
                    onChange={(e) =>
                      setSelectedWarden({ ...selectedWarden, [sector.id]: e.target.value })
                    }
                  >
                    <option value="">Select Warden</option>
                    {users
                      .filter(user => !user.assignedRoute)
                      .map(user => (
                        <option key={user.id} value={user.id}>{user.name}</option>
                      ))}
                  </select>
                  <button
                    onClick={() => {
                      const uid = selectedWarden[sector.id];
                      if (uid) onAssign(sector.id, uid);
                    }}
                  >
                    Assign
                  </button>
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default WardenAssignTable;
