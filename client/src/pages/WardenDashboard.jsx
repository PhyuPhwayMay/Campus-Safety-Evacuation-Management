import React, { useRef, useState, useEffect } from "react";
import mapboxgl from "mapbox-gl";
import { auth } from "../firebase/config";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db } from "../firebase/routeService";
import "mapbox-gl/dist/mapbox-gl.css";
import { Link, useNavigate } from "react-router-dom";

mapboxgl.accessToken =
  "pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw";

const WardenDashboard = () => {
  const [userId, setUserId] = useState(null);
  const [user, setUser] = useState(null);
  const [assignedSector, setAssignedSector] = useState(null);
  const [mission, setMission] = useState(null);

  const mapRef = useRef(null);
  const mapContainer = useRef(null);

  // Helpers to add/clear sector on map
  const clearSectorFromMap = () => {
    if (!mapRef.current || !assignedSector) return;
    const sourceId = `sector-${assignedSector.id}`;
    const fillLayerId = `sector-fill-${assignedSector.id}`;
    const lineLayerId = `sector-line-${assignedSector.id}`;
    const labelLayerId = `sector-label-${assignedSector.id}`;
    if (mapRef.current.getLayer(fillLayerId)) mapRef.current.removeLayer(fillLayerId);
    if (mapRef.current.getLayer(lineLayerId)) mapRef.current.removeLayer(lineLayerId);
    if (mapRef.current.getLayer(labelLayerId)) mapRef.current.removeLayer(labelLayerId);
    if (mapRef.current.getSource(sourceId)) mapRef.current.removeSource(sourceId);
  };

  const addSectorToMap = (sector, statusText) => {
    if (!mapRef.current || !sector?.coordinates) return;

    let coordinatesArray =
      typeof sector.coordinates === "string"
        ? JSON.parse(sector.coordinates)
        : sector.coordinates;

    let polygonCoordinates;
    if (Array.isArray(coordinatesArray[0]) && Array.isArray(coordinatesArray[0][0])) {
      polygonCoordinates = coordinatesArray;
    } else if (Array.isArray(coordinatesArray[0])) {
      polygonCoordinates = [coordinatesArray];
    } else {
      console.error("Invalid coordinate format");
      return;
    }

    const sourceId = `sector-${sector.id}`;
    const fillLayerId = `sector-fill-${sector.id}`;
    const lineLayerId = `sector-line-${sector.id}`;
    const labelLayerId = `sector-label-${sector.id}`;

    // remove existing first
    if (mapRef.current.getLayer(fillLayerId)) mapRef.current.removeLayer(fillLayerId);
    if (mapRef.current.getLayer(lineLayerId)) mapRef.current.removeLayer(lineLayerId);
    if (mapRef.current.getLayer(labelLayerId)) mapRef.current.removeLayer(labelLayerId);
    if (mapRef.current.getSource(sourceId)) mapRef.current.removeSource(sourceId);

    const geojson = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: { type: "Polygon", coordinates: polygonCoordinates },
          properties: {
            name: `${sector.name} (Level ${sector.level || "All"})`,
            status: statusText || "Pending",
          },
        },
      ],
    };

    mapRef.current.addSource(sourceId, { type: "geojson", data: geojson });

    mapRef.current.addLayer({
      id: fillLayerId,
      type: "fill",
      source: sourceId,
      paint: { "fill-color": "#3388ff", "fill-opacity": 0.5 },
    });

    mapRef.current.addLayer({
      id: lineLayerId,
      type: "line",
      source: sourceId,
      paint: { "line-color": "#3388ff", "line-width": 2 },
    });

    mapRef.current.addLayer({
      id: labelLayerId,
      type: "symbol",
      source: sourceId,
      layout: { "text-field": ["get", "name"], "text-size": 12, "text-anchor": "center" },
      paint: { "text-color": "#000000", "text-halo-color": "#ffffff", "text-halo-width": 1 },
    });

    const bounds = new mapboxgl.LngLatBounds();
    polygonCoordinates[0].forEach((coord) => bounds.extend(coord));
    mapRef.current.fitBounds(bounds, { padding: 50 });
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUserId(u ? u.uid : null);
    });
    return () => unsubscribe();
  }, []);

  // Fetch user + assignment/mission
  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return;

      const userDoc = await getDoc(doc(db, "users", userId));
      const userData = userDoc.data() || {};
      setUser(userData);

      // If unassigned -> clear state & map, and exit
      if (!userData.assignedRoute) {
        clearSectorFromMap();
        setAssignedSector(null);
        setMission(null);
        return;
      }

      // Assigned -> load sector + mission
      const sectorDoc = await getDoc(doc(db, "sectors", userData.assignedRoute));
      if (!sectorDoc.exists()) {
        // Sector was deleted; treat as unassigned
        clearSectorFromMap();
        setAssignedSector(null);
        setMission(null);
        // Optionally also patch user doc here to clean up dangling assignedRoute
        // await updateDoc(doc(db, "users", userId), { assignedRoute: null });
        return;
      }

      const sectorData = { id: sectorDoc.id, ...sectorDoc.data() };
      setAssignedSector(sectorData);

      const missionDocId = `${userData.assignedRoute}_${userId}`;
      const missionDoc = await getDoc(doc(db, "warden_missions", missionDocId));
      setMission(missionDoc.exists() ? missionDoc.data() : null);
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Init map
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

  // Draw/clear sector on changes
  useEffect(() => {
    if (!mapRef.current) return;
    if (assignedSector) {
      addSectorToMap(assignedSector, mission?.status);
    } else {
      clearSectorFromMap();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignedSector, mission?.status]);

  // Only build missionId when assigned + mission exists
  const missionId =
    user?.assignedRoute && mission ? `${user.assignedRoute}_${userId}` : null;

  const handleUpdateStatus = async (statusUpdate) => {
    if (!missionId) return;
    await updateDoc(doc(db, "warden_missions", missionId), statusUpdate);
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

      <div className="user-info">
        {hasAssignment && statusText === "Pending" && (
          <button onClick={() => handleUpdateStatus({ status: "In Progress", startedAt: new Date() })}>
            Start Mission
          </button>
        )}

        {hasAssignment && statusText === "In Progress" && (
          <>
            <button onClick={() => handleUpdateStatus({ status: "Help Needed", helpRequestedAt: new Date() })}>
              Need Help
            </button>
            <button onClick={() => handleUpdateStatus({ status: "Completed", completedAt: new Date() })}>
              Complete Mission
            </button>
          </>
        )}

        {hasAssignment && statusText === "Help Needed" && (
          <button onClick={() => handleUpdateStatus({ status: "Completed", completedAt: new Date() })}>
            Complete Mission
          </button>
        )}

        {hasAssignment && statusText === "Completed" && (
          <p>You have successfully completed the mission</p>
        )}
      </div>

      <div ref={mapContainer} style={{ height: "600px", marginTop: "20px" }} />
    </div>
  );
};

export default WardenDashboard;
