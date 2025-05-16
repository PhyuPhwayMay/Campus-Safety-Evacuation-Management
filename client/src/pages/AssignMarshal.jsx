import { getDocs, updateDoc, doc, collection, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { db } from "../firebase/routeService";
import MarshalAssignTable from "../components/MarshalAssignTable";
import { useNavigate } from "react-router-dom";

const AssignMarshal = () => {
    const [routes, setRoutes] = useState([]);
    const [marshals, setMarshals] = useState([]);
    const [missions, setMissions] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        //fetch routes and users from firebase
        const fetchData = async () => {
            const routeSnap = await getDocs(collection(db, 'routes'));
            const userSnap = await getDocs(collection(db, 'users'));
            const missionSnap = await getDocs(collection(db, "marshal_missions"));
            const routesData = routeSnap.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            const usersData = userSnap.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            const missionData = missionSnap.docs.map(doc => doc.data());

            setRoutes(routesData);
            setMarshals(usersData.filter(user => user.role === "marshal"));
            setMissions(missionData);
        }

        fetchData();

    }, []);

    const routesWithPoints = routes.map(route => {
        const coords = JSON.parse (route.coordinates || '[]');
        const totalPoints = coords.length;

        const assignedPoints = missions.filter(m => m.routeId === route.id).map(m=>JSON.stringify(m.assignedPoint));

        const availablePoints = coords.filter(
            point => !assignedPoints.includes(JSON.stringify(point))
        );

        return{
            ...route,
            totalPoints,
            availablePoints,
            assignedCount: totalPoints - availablePoints.length
        }
    })

    //Function for assigning marshal
    const handleAssign = async (userId, routeId) => {
            try {
                const userRef = doc(db, 'users', userId);
                const routeRef = doc(db, 'routes', routeId);
    
                //checks if the user alrdy have assigned route
                const user = marshals.find(u => u.id === userId);
                if (user.assignedRoute) {
                    alert("This marshal is already assigned.");
                    return;
                }
    
                const route = routes.find(r => r.id === routeId);
                const assigned = Array.isArray(route.assignedMarshal) ? route.assignedMarshal : [];
    
                const coordinates = JSON.parse(route.coordinates);
                const assignedPoints = assigned.map(mId => {
                    const mission = missions.find(m => m.userId === mId && m.routeId === routeId);
                    return mission?.assignedPoint;
                }).filter(Boolean);
    
                const unassignedPoint = coordinates.find(
                point => !assignedPoints.some(ap => ap[0] === point[0] && ap[1] === point[1])
            );
    
            if (!unassignedPoint) {
                alert("No unassigned points available in this route.");
                return;
            }
                if (!assigned.includes(userId)) {
                    const updatedMarshalList = [...assigned, userId];
    
                    //Update assignedRoute in users table
                    await updateDoc(userRef, { assignedRoute: routeId, assignedPoint: unassignedPoint })
    
                    //Update assignedMarshal in routes table
                    await updateDoc(routeRef, { assignedMarshal: updatedMarshalList });
    
                    //Create mission in Marshal mission collection
                    await setDoc(doc(db, "marshal_missions", `${routeId}_${userId}`), {
                        userId,
                        routeId,
                        assignedPoint: unassignedPoint,
                        status: "Pending",
                        completedAt: null
                    });
                    alert("Point Assignment Successful.")
    
                    setRoutes(prev => prev.map(r => r.id === routeId ? { ...r, assignedMarshal: updatedMarshalList } : r));
                    setMarshals(prev => prev.map(m => m.id === userId ? { ...m, assignedRoute: routeId, assignedPoint: unassignedPoint } : m));
                }
            } catch (error) {
                console.error("Assignment failed: ", error);
                alert("Route Assignment Failed.")
            }
    
        };


    return (
        <div className="page">
            <div className="header">
                <button className="btn btn-primary" onClick={() => navigate("/marshalleader")}>Back to Marshal Leader Dashboard</button>
            </div>
            <div className="content">
                <h2>Assign Marshals to Routes</h2>
                <MarshalAssignTable
                    routes={routesWithPoints}
                    users={marshals}
                    onAssign={handleAssign}
                />
            </div>
        </div>
    );
}


export default AssignMarshal;