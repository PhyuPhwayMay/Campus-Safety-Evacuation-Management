import React from 'react';

const SectorTable = ({ sectors, onUpdate, onDelete }) => {
  return (
    <table>
      <thead>
        <tr>
          <th>Sector</th>
          <th>Level</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {sectors.map(sector => (
          <tr key={sector.id}>
            <td>{sector.name}</td>
            <td>{sector.level || "All"}</td>
            <td>
              <button onClick={() => {
                const newName = prompt("New Name:", sector.name);
                const newLevel = prompt("New Level:", sector.level);
                onUpdate(sector.id, newName, newLevel);
              }}>Edit</button>
              <button onClick={() => onDelete(sector.id)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default SectorTable;
