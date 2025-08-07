import React, { useState } from 'react';

const ManageMarshalTable = ({ routes, marshals, missions, onAssign, onUnassign }) => {

    console.log("routes in table:", routes);
    console.log("marshals in table:", marshals);

    //function for retrieving routeid into route name.
    const getRouteName = (routeId) => {
        const route = routes.find(r => r.id === routeId)
        return route?.name || "None";
    };

    //function for retrieving mission status
    const getMissionStatus = (userId, routeId) => {
        const mission = missions.find(m => m.userId === userId && m.routeId === routeId)
        return mission?.status || "Not Assigned";
    }

    //setting color based on status
    const setStatusColor = (status) => {
        if (status === "In Progress") return "green";
        if (status === "Help Needed") return "red";
        if (status === "Pending") return "orange";
        return "gray";
    }

    return (
        <table >
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Assigned Route</th>
                    <th>Progress Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                {marshals.map((marshal) => (
                    <tr key={marshal.id}>
                        <td>{marshal.name}</td>
                        <td>{marshal.email}</td>
                        <td>{getRouteName(marshal.assignedRoute)}</td>
                        <td style={{ color: setStatusColor(getMissionStatus(marshal.id, marshal.assignedRoute)) }}>
                            {getMissionStatus(marshal.id, marshal.assignedRoute)}
                        </td>
                        <td>
                            {marshal.assignedRoute ? (
                                <button onClick={() => onUnassign(marshal.assignedRoute, marshal.id)}>
                                    Unassign
                                </button>
                            ) : (
                                <select
                                    onChange={(e) => onAssign(marshal.id, e.target.value)}
                                    defaultValue=""
                                >
                                    <option value="" disabled>Select Route</option>
                                    {routes.map(route => (
                                        <option key={route.id} value={route.id}>
                                            {route.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </td>
                    </tr>

                ))}
            </tbody>
        </table>
    );
};

export default ManageMarshalTable;