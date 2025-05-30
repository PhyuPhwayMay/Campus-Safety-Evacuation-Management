import React, { useRef, useState, useEffect } from "react";
import mapboxgl from 'mapbox-gl';
import { auth } from "../firebase/config";
import { doc, getDoc, getDocs, collection, updateDoc } from "firebase/firestore";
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

                const point = mission?.assignedPoint || user?.assignedPoint;

                if (point) {
                    new mapboxgl.Marker({ color: 'green' })
                        .setLngLat(point)
                        .setPopup(new mapboxgl.Popup().setText("Your Assigned Point"))
                        .addTo(mapRef.current);
                    mapRef.current.flyTo({ center: point, zoom: 17 });
                }
                if (user?.assignedRoute) {
                    renderRoutesOnMap(mapRef.current, user.assignedRoute);
                }
            });
        } else if (mapRef.current && (mission?.assignedPoint || user?.assignedPoint)) {
            const point = mission?.assignedPoint || user?.assignedPoint;

            new mapboxgl.Marker({ color: 'green' })
                .setLngLat(point)
                .setPopup(new mapboxgl.Popup().setText("Your Assigned Point"))
                .addTo(mapRef.current);

            mapRef.current.flyTo({ center: point, zoom: 17 });

            if (user?.assignedRoute) {
                renderRoutesOnMap(mapRef.current, user.assignedRoute);
            }
        }
    }, [user]);

    //function for changing status
    const handleReady = async () => {
        await updateDoc(doc(db, "marshal_missions", `${user.assignedRoute}_${userId}`), {
            status: "Ready",
            completedAt: new Date()
        });
        setMission(prev => ({ ...prev, status: "Ready", completedAt: new Date() }));
    }

    //function for changing status for help
    const handleHelp = async () => {
        await updateDoc(doc(db, "marshal_missions", `${user.assignedRoute}_${userId}`), {
            status: "Need Assistance",
        });
        setMission(prev => ({ ...prev, status: "Need Assistance", completedAt: new Date() }));
    }

    return (
        <div>

            <h2>{user ? `Welcome ${user.role} ${user.name}` : "Loading user..."}</h2>
            <div className="user-info">
                <p><strong>Assigned Route:</strong> {assignedRoute?.name || "Not Assigned"} </p>
                <p><strong>Status:</strong> {mission?.status || "Loading..."}</p>

                <p>{user?.role === "marshal" ? (
                    <>
                        You are assigned as a <strong>marshal</strong>. Your mission is to <strong><i>GUIDE THE CROWD TO the SAFE ZONE</i></strong>. You are supposed to be at the <strong><i style={{ color: 'green' }}>assigned point; highlighted in GREEN</i></strong> in the map.
                    </>
                ) : "Unknown Role"}</p>

                {(mission?.status === "Pending" || mission?.status ==="Need Assistance") && <button className="mission-btn" onClick={handleReady}>Ready</button>}
                {mission?.status === "Ready" && <p>Hurray! Please guide the crowd to the safe zone.</p>}
                <button className="btn btn-primary" style={{backgroundColor: "red"}} onClick={handleHelp}>Need Help</button>
            </div>


            <div ref={mapContainer} style={{ height: "500px", marginTop: "20px" }}></div>


        </div>
    )
}

export default MarshalDashboard;