import React, { useRef, useState, useEffect } from "react";
import mapboxgl from 'mapbox-gl';
import { auth } from "../firebase/config";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db } from "../firebase/routeService";
import { renderRoutesOnMap } from '../utils/mapUtils';
import 'mapbox-gl/dist/mapbox-gl.css';

mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';

const WardenDashboard = () => {
  const [userId, setUserId] = useState(null);
  const [user, setUser] = useState(null);
  const [assignedSector, setAssignedSector] = useState(null);
  const [mission, setMission] = useState(null);

  const mapRef = useRef(null);
  const mapContainer = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setUserId(user.uid);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const userDoc = await getDoc(doc(db, "users", userId));
      const userData = userDoc.data();
      setUser(userData);

      if (userData.assignedRoute) {
        const sectorDoc = await getDoc(doc(db, "sectors", userData.assignedRoute));
        setAssignedSector({ id: sectorDoc.id, ...sectorDoc.data() });

        const missionDoc = await getDoc(doc(db, "warden_missions", `${userData.assignedRoute}_${userId}`));
        setMission(missionDoc.data());
      }
    };
    if (userId) fetchData();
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

      mapRef.current.on("load", () => {
        console.log("Map loaded");
      });
    }
  }, []);

  useEffect(() => {
    if (mapRef.current && user?.assignedRoute) {
      renderRoutesOnMap(mapRef.current, userId); 
    }
  }, [user]);

  const missionId = `${user?.assignedRoute}_${userId}`;

  const handleUpdateStatus = async (statusUpdate) => {
    await updateDoc(doc(db, "warden_missions", missionId), statusUpdate);
    setMission(prev => ({ ...prev, ...statusUpdate }));
  };

  return (
    <div>
      <h2>{user ? `Welcome Warden ${user.name}` : "Loading..."}</h2>
      <p><strong>Assigned Sector:</strong> {assignedSector?.name || "None"}</p>
      <p><strong>Status:</strong> {mission?.status || "Pending"}</p>

      <div className="user-info">
        {mission?.status === "Pending" && (
          <button onClick={() => handleUpdateStatus({ status: "In Progress", startedAt: new Date() })}>
            Start Mission
          </button>
        )}
        {mission?.status === "In Progress" && (
          <>
            <button onClick={() => handleUpdateStatus({ status: "Help Needed", helpRequestedAt: new Date() })}>
              Need Help
            </button>
            <button onClick={() => handleUpdateStatus({ status: "Completed", completedAt: new Date() })}>
              Complete Mission
            </button>
          </>
        )}
        {mission?.status === "Completed" && (
          <button onClick={() => handleUpdateStatus({
            status: "Pending", startedAt: null, completedAt: null, helpRequestedAt: null
          })}>
            Reset
          </button>
        )}
      </div>

      <div ref={mapContainer} style={{ height: "600px", marginTop: "20px" }}></div>
    </div>
  );
};

export default WardenDashboard;
