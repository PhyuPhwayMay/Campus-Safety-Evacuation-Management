import React, { useState } from 'react';

const MarshalAssignTable = ({ routes, users, onAssign }) => {
    const [selectedMarshal, setSelectedMarshal] = useState({});

    return (
        <table >
            <thead>
                <tr>
                    <th>Routes</th>
                    <th>Assigned Marshals</th>
                    <th>Assign</th>
                </tr>
            </thead>
            <tbody>
                {routes.map(route => (
                    <tr key={route.id}>
                        <td>{route.name}</td>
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
                                onClick={() => {
                                    if (selectedMarshal[route.id]) {
                                        onAssign(route.id, selectedMarshal[route.id]);
                                    }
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

export default MarshalAssignTable;