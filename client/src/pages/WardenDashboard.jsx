import React, { useRef, useState, useEffect } from "react";
import mapboxgl from "mapbox-gl";
import { auth } from "../firebase/config";
import {
  doc,
  getDoc,
  setDoc,     
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db } from "../firebase/routeService";
import "mapbox-gl/dist/mapbox-gl.css";

mapboxgl.accessToken =
  "pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw";

const WardenDashboard = () => {
  const [userId, setUserId] = useState(null);
  const [user, setUser] = useState(null);
  const [assignedSector, setAssignedSector] = useState(null);
  const [mission, setMission] = useState(null);

  const mapRef = useRef(null);
  const mapContainer = useRef(null);


  const clearSectorFromMap = () => {
    if (!mapRef.current || !assignedSector) return;
    const id = assignedSector.id;
    const src = `sector-${id}`;
    const fill = `sector-fill-${id}`;
    const line = `sector-line-${id}`;
    const label = `sector-label-${id}`;
    if (mapRef.current.getLayer(fill)) mapRef.current.removeLayer(fill);
    if (mapRef.current.getLayer(line)) mapRef.current.removeLayer(line);
    if (mapRef.current.getLayer(label)) mapRef.current.removeLayer(label);
    if (mapRef.current.getSource(src)) mapRef.current.removeSource(src);
  };

  const addSectorToMap = (sector, statusText) => {
    if (!mapRef.current || !sector?.coordinates) return;

    let coords = typeof sector.coordinates === "string"
      ? JSON.parse(sector.coordinates)
      : sector.coordinates;

   
    if (Array.isArray(coords[0]) && Array.isArray(coords[0][0])) {
    } else if (Array.isArray(coords[0])) {
      coords = [coords];
    } else {
      console.error("Invalid sector coordinate format:", sector.coordinates);
      return;
    }

    const id = sector.id;
    const src = `sector-${id}`;
    const fill = `sector-fill-${id}`;
    const line = `sector-line-${id}`;
    const label = `sector-label-${id}`;

    if (mapRef.current.getLayer(fill)) mapRef.current.removeLayer(fill);
    if (mapRef.current.getLayer(line)) mapRef.current.removeLayer(line);
    if (mapRef.current.getLayer(label)) mapRef.current.removeLayer(label);
    if (mapRef.current.getSource(src)) mapRef.current.removeSource(src);

    const geojson = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: { type: "Polygon", coordinates: coords },
          properties: {
            name: `${sector.name} (Level ${sector.level || "All"})`,
            status: statusText || "Pending",
          },
        },
      ],
    };

    mapRef.current.addSource(src, { type: "geojson", data: geojson });
    mapRef.current.addLayer({
      id: fill,
      type: "fill",
      source: src,
      paint: { "fill-color": "#3388ff", "fill-opacity": 0.5 },
    });
    mapRef.current.addLayer({
      id: line,
      type: "line",
      source: src,
      paint: { "line-color": "#3388ff", "line-width": 2 },
    });
    mapRef.current.addLayer({
      id: label,
      type: "symbol",
      source: src,
      layout: { "text-field": ["get", "name"], "text-size": 12, "text-anchor": "center" },
      paint: { "text-color": "#000000", "text-halo-color": "#ffffff", "text-halo-width": 1 },
    });

    const bounds = new mapboxgl.LngLatBounds();
    coords[0].forEach((c) => bounds.extend(c));
    mapRef.current.fitBounds(bounds, { padding: 50 });
  };

  //Auth funciton
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUserId(u ? u.uid : null));
    return () => unsub();
  }, []);

  //Load user, sector, mission
  useEffect(() => {
    const run = async () => {
      if (!userId) return;

      const uDoc = await getDoc(doc(db, "users", userId));
      const uData = uDoc.data() || {};
      setUser(uData);

      if (!uData.assignedRoute) {
        clearSectorFromMap();
        setAssignedSector(null);
        setMission(null);
        return;
      }

      const sDoc = await getDoc(doc(db, "sectors", uData.assignedRoute));
      if (!sDoc.exists()) {
        clearSectorFromMap();
        setAssignedSector(null);
        setMission(null);
        return;
      }
      const sector = { id: sDoc.id, ...sDoc.data() };
      setAssignedSector(sector);

      const mId = `${uData.assignedRoute}_${userId}`;
      const mDoc = await getDoc(doc(db, "warden_missions", mId));
      setMission(mDoc.exists() ? mDoc.data() : null);
    };
    run();
  }, [userId]);

  
  useEffect(() => {
    if (mapRef.current || !mapContainer.current) return;
    mapRef.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v11",
      center: [103.9326, 1.3455],
      zoom: 16,
    });
    mapRef.current.addControl(new mapboxgl.NavigationControl());
  }, []);

  
  useEffect(() => {
    if (!mapRef.current) return;
    if (assignedSector) {
      addSectorToMap(assignedSector, mission?.status);
    } else {
      clearSectorFromMap();
    }

  }, [assignedSector, mission?.status]);

 
  const missionId =
    user?.assignedRoute && userId ? `${user.assignedRoute}_${userId}` : null;

  const handleUpdateStatus = async (statusUpdate) => {
    if (!missionId) return;
    await setDoc(
      doc(db, "warden_missions", missionId),
      {
        ...statusUpdate,
        userId,                                 
        sectorId: user?.assignedRoute,          
        sectorName: assignedSector?.name || "",
        updatedAt: new Date(),
      },
      { merge: true }
    );
    setMission((prev) => ({ ...prev, ...statusUpdate }));
  };

  const hasAssignment = Boolean(user?.assignedRoute);
  const statusText = hasAssignment ? mission?.status || "Pending" : "No active mission";

  return (
    <div>
      <h2>{user ? `Welcome Warden ${user.name}` : "Loading..."}</h2>

      <p>
        <strong>Assigned Sector:</strong>{" "}
        {assignedSector?.name || "None — you are not currently assigned to any sector"}
      </p>
      <p>
        <strong>Status:</strong> {statusText}
      </p>

      <div className="user-info" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {hasAssignment && statusText === "Pending" && (
          <button onClick={() => handleUpdateStatus({ status: "In Progress", startedAt: new Date() })}>
            Start Mission
          </button>
        )}

        {hasAssignment && statusText === "In Progress" && (
          <>
            <button
              style={{ background: "#dc2626", color: "#fff" }}
              onClick={() => handleUpdateStatus({ status: "Help Needed", helpRequestedAt: new Date() })}
            >
              Need Help
            </button>
            <button
              style={{ background: "#16a34a", color: "#fff" }}
              onClick={() => handleUpdateStatus({ status: "Completed", completedAt: new Date() })}
            >
              Complete Mission
            </button>
          </>
        )}

        {hasAssignment && statusText === "Help Needed" && (
          <button
            style={{ background: "#16a34a", color: "#fff" }}
            onClick={() => handleUpdateStatus({ status: "Completed", completedAt: new Date() })}
          >
            Complete Mission
          </button>
        )}

        {hasAssignment && statusText === "Completed" && (
          <p>You have successfully completed the mission.</p>
        )}
      </div>

      <div ref={mapContainer} style={{ height: "600px", marginTop: "20px" }} />
    </div>
  );
};

export default WardenDashboard;
