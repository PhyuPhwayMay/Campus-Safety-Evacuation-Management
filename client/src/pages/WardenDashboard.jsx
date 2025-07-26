import React, { useRef, useState, useEffect } from "react";
import mapboxgl from 'mapbox-gl';
import { auth } from "../firebase/config";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db } from "../firebase/routeService";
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
        // Add sector after map loads
        if (assignedSector) {
          addSectorToMap(assignedSector);
        }
      });
    }
  }, []);

  useEffect(() => {
    if (mapRef.current && assignedSector && mapRef.current.isStyleLoaded()) {
      addSectorToMap(assignedSector);
    }
  }, [assignedSector]);

  const addSectorToMap = (sector) => {
    if (!mapRef.current || !sector.coordinates) return;

    try {
      console.log("Adding sector to map:", sector.name);
      console.log("Raw coordinates:", sector.coordinates);

      // Parse coordinates - handle both string and array formats
      let coordinatesArray;
      if (typeof sector.coordinates === 'string') {
        coordinatesArray = JSON.parse(sector.coordinates);
      } else {
        coordinatesArray = sector.coordinates;
      }

      console.log("Parsed coordinates:", coordinatesArray);

      // Ensure we have the correct polygon structure
      // If coordinates are [[[lng, lat], [lng, lat]...]], use as is
      // If coordinates are [[lng, lat], [lng, lat]...], wrap in array
      let polygonCoordinates;
      if (Array.isArray(coordinatesArray[0]) && Array.isArray(coordinatesArray[0][0])) {
        // Already in correct format: [[[lng, lat], [lng, lat]...]]
        polygonCoordinates = coordinatesArray;
      } else if (Array.isArray(coordinatesArray[0])) {
        // Format: [[lng, lat], [lng, lat]...] - wrap in array
        polygonCoordinates = [coordinatesArray];
      } else {
        console.error("Invalid coordinate format");
        return;
      }

      console.log("Final polygon coordinates:", polygonCoordinates);

      const sourceId = `sector-${sector.id}`;
      const fillLayerId = `sector-fill-${sector.id}`;
      const lineLayerId = `sector-line-${sector.id}`;
      const labelLayerId = `sector-label-${sector.id}`;

      // Remove existing layers if they exist
      if (mapRef.current.getLayer(fillLayerId)) {
        mapRef.current.removeLayer(fillLayerId);
      }
      if (mapRef.current.getLayer(lineLayerId)) {
        mapRef.current.removeLayer(lineLayerId);
      }
      if (mapRef.current.getLayer(labelLayerId)) {
        mapRef.current.removeLayer(labelLayerId);
      }
      if (mapRef.current.getSource(sourceId)) {
        mapRef.current.removeSource(sourceId);
      }

      const geojson = {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: polygonCoordinates
            },
            properties: {
              name: `${sector.name} (Level ${sector.level || "All"})`,
              status: mission?.status || "Pending"
            }
          }
        ]
      };

      console.log("GeoJSON:", JSON.stringify(geojson, null, 2));

      // Add source
      mapRef.current.addSource(sourceId, {
        type: "geojson",
        data: geojson
      });

      // Add fill layer
      mapRef.current.addLayer({
        id: fillLayerId,
        type: "fill",
        source: sourceId,
        paint: {
          "fill-color": "#3388ff",
          "fill-opacity": 0.5
        }
      });

      // Add line layer
      mapRef.current.addLayer({
        id: lineLayerId,
        type: "line",
        source: sourceId,
        paint: {
          "line-color": "#3388ff",
          "line-width": 2
        }
      });

      // Add label layer
      mapRef.current.addLayer({
        id: labelLayerId,
        type: "symbol",
        source: sourceId,
        layout: {
          "text-field": ["get", "name"],
          "text-size": 12,
          "text-anchor": "center"
        },
        paint: {
          "text-color": "#000000",
          "text-halo-color": "#ffffff",
          "text-halo-width": 1
        }
      });

      // Fit map to sector bounds
      const bounds = new mapboxgl.LngLatBounds();
      polygonCoordinates[0].forEach(coord => {
        bounds.extend(coord);
      });
      mapRef.current.fitBounds(bounds, { padding: 50 });

      console.log("Successfully added sector to map");
    } catch (error) {
      console.error("Error adding sector to map:", error);
    }
  };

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