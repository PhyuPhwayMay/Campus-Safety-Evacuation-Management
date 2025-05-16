import React, { useState } from 'react';

const MarshalAssignTable = ({ routes, users, onAssign }) => {
    const [selectedMarshal, setSelectedMarshal] = useState({});

    return (
        <table >
            <thead>
                <tr>
                    <th>Routes</th>
                    <th>Points Assigned / Total</th>
                    <th>Assigned Marshals</th>
                    <th>Assign</th>
                </tr>
            </thead>
            <tbody>
                {routes.map(route => {
                    const available = route.availablePoints?.length || 0;
                    const total = route.totalPoints || 0;
                    const disabled = available === 0;

                    return (
                        <tr key={route.id}>
                            <td>{route.name}</td>
                            <td>{total - available} / {total}</td>
                            <td>
                                {(route.assignedMarshal || []).map(uid => {
                                    const user = users.find(u => u.id === uid);
                                    return user ? user.name : uid;
                                }).join(', ')}
                            </td>
                            <td>
                                <select
                                    value={selectedMarshal[route.id] || ''}
                                    onChange={(e) =>
                                        setSelectedMarshal({ ...selectedMarshal, [route.id]: e.target.value })
                                    }
                                    disabled={disabled}
                                >
                                    <option value=''>Select Marshal</option>
                                    {/* Showing only unassigned marshals in the dropdown */}
                                    {users
                                        .filter(user => !user.assignedRoute)
                                        .map(user => (
                                            <option key={user.id} value={user.id}>{user.name}</option>
                                        ))}
                                </select>
                                <button
                                    disabled={disabled || !selectedMarshal[route.id]}
                                    onClick={() => {
                                        if (selectedMarshal[route.id]) {
                                            onAssign(selectedMarshal[route.id], route.id);
                                        }
                                    }}
                                >
                                    Assign
                                </button>
                                {disabled && <div style={{ color: 'red' }}>No points available for this route.</div>}
                            </td>
                        </tr>
                    )
                })}
            </tbody>
        </table>
    );
};

export default MarshalAssignTable;