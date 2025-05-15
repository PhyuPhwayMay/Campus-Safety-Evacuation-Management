import React, { useRef, useState, useEffect } from "react";
import mapboxgl from 'mapbox-gl';
import { auth } from "../firebase/config";
import { doc, getDoc, getDocs, collection } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db } from "../firebase/routeService";
import { renderRoutesOnMap } from '../utils/mapUtils';
import 'mapbox-gl/dist/mapbox-gl.css';

mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';

const MarshalDashboard = () => {
    const [userId, setUserId] = useState(null);
    const [user, setUser] = useState(null);
    const [assignedRoute, setAssignedRoute] = useState(null);
    const [mission, setMission] = useState(null);
    const [allRoutes, setAllRoutes] = useState([]);

    const mapRef = useRef(null);
    const mapContainer = useRef(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                console.log("Authenticated user:", user.uid);
                setUserId(user.uid);
            } else {
                alert("Not logged in.")
            }
        });

        return () => unsubscribe();
    }, [])

    useEffect(() => {

        console.log("Running fetchUserData for:", userId);

        if (!userId) return;

        const fetchUserData = async () => {
            try {
                const userDoc = await getDoc(doc(db, "users", userId));
                if (!userDoc.exists()) return;
                const userData = userDoc.data();
                console.log("Fetched User doc: ", userData)
                setUser(userData);

                const missionDoc = await getDoc(doc(db, "marshal_missions", `${userData.assignedRoute}_${userId}`));
                if (missionDoc.exists()) setMission(missionDoc.data());

                const assignedRouteDoc = await getDoc(doc(db, "routes", userData.assignedRoute));
                if (assignedRouteDoc.exists()) setAssignedRoute({ id: assignedRouteDoc.id, ...assignedRouteDoc.data() });

                const routesDoc = await getDocs(collection(db, "routes"));
                const routeList = routesDoc.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setAllRoutes(routeList);

            } catch (error) {
                console.error("Error fetching data: ", error);
                alert("Unable to fetch data")
            }
        };
        fetchUserData();
    }, [userId]);

    useEffect(() => {
        if (!mapRef.current && mapContainer.current) {
            mapRef.current = new mapboxgl.Map({
                container: mapContainer.current,
                style: 'mapbox://styles/mapbox/streets-v11',
                center: [103.9326, 1.3455],
                zoom: 16,
            });

            mapRef.current.addControl(new mapboxgl.NavigationControl());

            // Wait for the map to load
            mapRef.current.on("load", () => {
                if (user?.assignedRoute) {
                    renderRoutesOnMap(mapRef.current, user.assignedRoute);
                } else {
                    console.log("Map loaded but no assigned route yet");
                }
            });
        } else if (mapRef.current && user?.assignedRoute) {
            // If map already exists and user is now available, call again
            renderRoutesOnMap(mapRef.current, user.assignedRoute);
        }
    }, [user]);

    return (
        <div>
            {!user ? (
                <p className="loading">Loading ... Please wait</p>
            ) : (
                <>
                    <h2>Welcome {user.role} {user.name}</h2>
                    <div ref={mapContainer} style={{ height: "500px", marginTop: "20px" }}></div>
                </>
            )}
        </div>
    )
}

export default MarshalDashboard;