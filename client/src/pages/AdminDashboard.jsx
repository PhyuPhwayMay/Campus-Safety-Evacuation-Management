import React, { useEffect, useState, useRef } from "react";
import mapboxgl from "mapbox-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";
import { addRouteToFirestore, updateRoute, deleteRoute } from "../firebase/routeService";
import { renderRoutesInDraw, renderRouteLabels, renderBlockInDraw, renderBlockLabels, renderRoutesOnMap } from "../utils/mapUtils";
import { useNavigate } from "react-router-dom";

mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';


const AdminDashboard = () => {
  const mapRef = useRef(null);
  const drawRef = useRef(null);
  const navigate = useNavigate();
  const [is3DView, setIs3DView] = useState(false);

  const initializeMap = async (enabled3D = false) => {
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
      drawRef.current = null;
    };

    const map = new mapboxgl.Map({
      container: "admin-map",
      style: "mapbox://styles/mapbox/streets-v11",
      center: [103.9326, 1.3455], // Temasek Poly
      zoom: 16,
      pitch: enabled3D ? 60 : 0,
      bearing: enabled3D ? 40 : 0,
    });

    mapRef.current = map;
    let draw = null;

    if (!enabled3D) {
      // Add Draw controls
      draw = new MapboxDraw({
        displayControlsDefault: false,
        controls: {
          line_string: true,
          polygon: true,
          trash: true
        },
        defaultMode: "draw_line_string"
      });

      map.addControl(draw);
      drawRef.current = draw;

      // Get coordinates on draw create
      map.on("draw.create", async (e) => {
        const coords = e.features[0].geometry.coordinates;
        const type = e.features[0].geometry.type;
        const name = prompt("Enter a name for this route: ")

        if (!name) return;

        try {
          await addRouteToFirestore(type.toLowerCase(), coords, name);
          alert("Route saved successfully!");
        } catch (error) {
          alert("Failed to save route.");
          console.error("Error saving route:", error);
        }
      });

      //for updating route
      map.on("draw.update", async (e) => {
        const feature = e.features[0];
        const id = feature.id;
        const type = feature.geometry.type.toLowerCase();
        const coords = feature.geometry.coordinates;

        console.log("Update event - Feature ID:", id, "Type:", type); // Debug log

        try {
          await updateRoute(id, type, coords);
          alert("Route updated.");
        } catch (error) {
          console.error("Error updating route:", error);
          alert("Failed to update route.");
        }
      });

      //for deleting route
      map.on("draw.delete", async (e) => {
        for (const feature of e.features) {
          await deleteRoute(feature.id);
        }
        alert("Route deleted.");
      });
    }

    map.on("load", async () => {
      if (enabled3D) {
        // Add 3D terrain and buildings
        map.addSource('mapbox-dem', {
          type: 'raster-dem',
          url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
          tileSize: 512,
          maxzoom: 14,
        });
        map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });

        map.addLayer({
          id: '3D-buildings',
          source: 'composite',
          'source-layer': 'building',
          filter: ['==', 'extrude', 'true'],
          type: 'fill-extrusion',
          minzoom: 15,
          paint: {
            'fill-extrusion-color': '#AAA',
            'fill-extrusion-height': ['get', 'height'],
            'fill-extrusion-base': ['get', 'min_height'],
            'fill-extrusion-opacity': 0.6,
          },
        });

        // Render routes and blocks in 3D (read-only)
        await renderRoutesOnMap(map, { enabled3D: true })
        
      } else {
        // Load routes and blocks in 2D (editable)
        await renderRoutesInDraw(map, draw);
        await renderRouteLabels(map);
        await renderBlockInDraw(map, draw);
        await renderBlockLabels(map);
        }
      });
    }

  useEffect(() => {
    initializeMap(is3DView);
  }, [is3DView]);

  const toggleView = () => {
    setIs3DView(!is3DView);
  }

  const startSimulation = async () => {
    await fetch("http://localhost:5050/startSimulation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Evacuation Simulation Started",
        body: "The campus evacuation simulation has started. Please complete your assigned task."
      })
    })
    alert("Everyone has been notified about simulation.")
  }
  return (
    <div>
      <div style={{ padding: "1rem", display: "flex", alignItems: "center", gap: "1rem" }}>
        <h2 style={{ padding: "1rem" }}>Admin Route Management</h2>
        <button onClick={toggleView} style={{
          padding: "0.5rem 1rem",
          backgroundColor: is3DView ? "#007bff" : "#28a745",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer"
        }}>
          {is3DView ? "Switch to 2D (Edit Mode)" : "Switch to 3D (View Mode)"}
        </button>
        <button onClick={startSimulation}>Start Simulation</button>
        <button onClick={() => navigate("/manage-user")}>Manage Users</button>
      </div>
      {is3DView && (
        <div style={{
          padding: "0.5rem 1rem",
          backgroundColor: "#fff3cd",
          color: "#856404",
          border: "1px solid #ffeaa7",
          borderRadius: "4px",
          margin: "0 1rem"
        }}>
          <strong>3D View Mode:</strong> This is a read-only view. Switch to 2D to edit routes and sectors.
        </div>
      )}
      <div id="admin-map" style={{ width: "100%", height: "80vh" }} />
    </div>
  );
};

export default AdminDashboard;
