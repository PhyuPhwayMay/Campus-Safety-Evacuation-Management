import React, { useState } from 'react';

const WardenAssignTable = ({ sectors, users, onAssign }) => {
  const [selectedWarden, setSelectedWarden] = useState({});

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
            <td>{sector.level || 'All'}</td>
            <td>
              {(sector.assignedWarden || []).map(uid => {
                const user = users.find(u => u.id === uid);
                return user ? user.name : uid;
              }).join(', ') || "None"}
            </td>
            <td>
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
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default WardenAssignTable;
