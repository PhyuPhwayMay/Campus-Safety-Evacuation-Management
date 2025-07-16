import { getDocs, setDoc, deleteDoc, updateDoc, doc, collection, onSnapshot } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { db } from "../firebase/routeService";
import { useNavigate } from "react-router-dom";
import ManageMarshalTable from "../components/ManageMarshalTable";

const ManageMarshal = () => {
    const [routes, setRoutes] = useState([]);
    const [marshals, setMarshals] = useState([]);
    const [missions, setMissions] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        //fetch routes and users from firebase
        const fetchData = async () => {
            const routeSnap = await getDocs(collection(db, 'routes'));
            const userSnap = await getDocs(collection(db, 'users'));

            const routesData = routeSnap.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            const usersData = userSnap.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            setRoutes(routesData);
            setMarshals(usersData.filter(user => user.role === "marshal"));
        };

        fetchData();

    }, []);

    //function for retrieving mission data to track progress
    useEffect(() => {
        const unsub = onSnapshot(collection(db, "marshal_missions"), (snapshot) => {
            const missionData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setMissions(missionData);
        });

        return () => unsub();
    }, []);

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

            const assignedIndices = assigned.map(mId => {
                const mission = missions.find(m => m.userId === mId && m.routeId === routeId);
                return mission?.assignedIndex;
            }).filter(i => typeof i === 'number');

            //finding first unassigned index
            let unassignedIndex = -1;
            for (let i = 0; i < coordinates.length; i++) {
                if (!assignedIndices.includes(i)) {
                    unassignedIndex = i;
                    break;
                }
            }
            
            if(unassignedIndex === -1){
                alert("No assigned points available in this route.");
                return;
            }

            const unassignedPoint = coordinates[unassignedIndex];
            
            if (!assigned.includes(userId)) {
                const updatedMarshalList = [...assigned, userId];

                //Update assignedRoute in users table
                await updateDoc(userRef, { assignedRoute: routeId, assignedPoint: unassignedPoint, assignedIndex : unassignedIndex });

                //Update assignedMarshal in routes table
                await updateDoc(routeRef, { assignedMarshal: updatedMarshalList });

                //Create mission in Marshal mission collection
                await setDoc(doc(db, "marshal_missions", `${routeId}_${userId}`), {
                    userId,
                    routeId,
                    assignedPoint: unassignedPoint,
                    assignedIndex: unassignedIndex,
                    status: "Pending",
                    completedAt: null
                });
                alert("Point Assignment Successful.")

                setRoutes(prev => prev.map(r => r.id === routeId ? { ...r, assignedMarshal: updatedMarshalList } : r));
                setMarshals(prev => prev.map(m => m.id === userId ? { ...m, assignedRoute: routeId, assignedPoint: unassignedPoint, assignedIndex: unassignedIndex } : m));
            }
        } catch (error) {
            console.error("Assignment failed: ", error);
            alert("Route Assignment Failed.")
        }

    };

    //function for unassigning user
    const handleUnassign = async (routeId, userId) => {
        try {
            const userRef = doc(db, 'users', userId);
            const routeRef = doc(db, 'routes', routeId);

            //update user
            await updateDoc(userRef, { assignedRoute: null, assignedIndex: null , assignedPoint: null});

            //update route
            const route = routes.find(r => r.id === routeId)
            const updatedAssignedMarshal = route.assignedMarshal.filter(id => id !== userId);
            await updateDoc(routeRef, { assignedMarshal: updatedAssignedMarshal });
            await deleteDoc(doc(db, "marshal_missions", `${routeId}_${userId}`));

            alert("Route Unassignment Successful.")

            setRoutes(prev => prev.map(r => r.id === routeId ? { ...r, assignedMarshal: updatedAssignedMarshal } : r));
            setMarshals(prev => prev.map(m => m.id === userId ? { ...m, assignedRoute: null, assignedIndex: null } : m));
        } catch (error) {
            console.error("Assignment failed: ", error);
            alert("Route Assignment Failed.")
        }

    }

    const handleAllReady = async () => {
        const snapshot = await getDocs(collection(db, "marshal_missions"));
        const allReady = snapshot.docs.every(doc => doc.data().status === "Ready");

        if (allReady) {
            await fetch("http://localhost:5050/notifyAdmin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: "All Marshals Ready",
                    body: "All marshals have reached their assigned points."
                })
            })
            alert("Admin has been Notified.")
        }
        else {
            alert("Please double check. Not all marshals are ready yet.")
        }
    }


    return (
        <div className="page">
            <div className="header">
                <button className="btn btn-primary" onClick={() => navigate("/marshalleader")}>Back to Marshal Leader Dashboard</button>
            </div>
            <div className="content">
                <h2>Manage Marshals</h2>
                <button onClick={handleAllReady}>All Marshals Ready</button>
                <ManageMarshalTable
                    routes={routes}
                    marshals={marshals}
                    missions={missions}
                    onAssign={handleAssign}
                    onUnassign={handleUnassign}
                />
            </div>
        </div>
    );
}


export default ManageMarshal;