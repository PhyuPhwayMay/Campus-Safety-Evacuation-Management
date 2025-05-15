import { getDocs, updateDoc, doc, collection, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { db } from "../firebase/routeService";
import MarshalAssignTable from "../components/MarshalAssignTable";
import { useNavigate } from "react-router-dom";

const AssignMarshal = () => {
    const [routes, setRoutes] = useState([]);
    const [marshals, setMarshals] = useState([]);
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

    //Function for assigning marshal
    const handleAssign = async (routeId, userId) => {
        try{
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

        if (!assigned.includes(userId)) {
            const updated = [...assigned, userId];

            //Update assignedRoute in users table
            await updateDoc(userRef, { assignedRoute: routeId })

            //Update assignedMarshal in routes table
            await updateDoc(routeRef, { assignedMarshal: updated });

            //Create mission in Marshal mission collection
            await setDoc(doc(db, "marshal_missions", `${routeId}_${userId}`), {
                userId,
                routeId,
                status: "pending",
                startedAt: null,
                completedAt: null
            });
            alert("Route Assignment Successful.")

            setRoutes(prev => prev.map(r => r.id === routeId ? { ...r, assignedMarshal: updated } : r));
            setMarshals(prev => prev.map(m => m.id === userId ? { ...m, assignedRoute: routeId } : m));
        }
        }catch(error){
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
                    routes={routes}
                    users={marshals}
                    onAssign={handleAssign}
                />
            </div>
        </div>
    );
}


export default AssignMarshal;