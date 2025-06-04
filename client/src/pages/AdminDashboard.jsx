import React, { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";
import { useNavigate, Link } from "react-router-dom";

import {
  addRouteToFirestore,
  updateRoute,
  deleteRoute
} from "../firebase/routeService";

import {
  renderRoutesInDraw,
  renderRouteLabels,
  renderBlockInDraw,
  renderBlockLabels
} from "../utils/mapUtils";

mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';

const AdminDashboard = () => {
  const mapRef = useRef(null);
  const drawRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (mapRef.current) return;

    const map = new mapboxgl.Map({
      container: "admin-map",
      style: "mapbox://styles/mapbox/streets-v11",
      center: [103.9326, 1.3455], // Temasek Poly
      zoom: 16
    });

    const draw = new MapboxDraw({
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

    map.on("load", async () => {
      await renderRoutesInDraw(map, draw);
      await renderRouteLabels(map);
      await renderBlockInDraw(map, draw);
      await renderBlockLabels(map);
    });

    map.on("draw.create", async (e) => {
      const feature = e.features[0];
      const coords = feature.geometry.coordinates;
      const type = feature.geometry.type;

      const name = prompt("Enter a name for this route:");
      if (!name) return;

      try {
        await addRouteToFirestore(type.toLowerCase(), coords, name);
        alert("Route saved successfully!");
      } catch (error) {
        alert("Failed to save route.");
        console.error("Error saving route:", error);
      }
    });

    map.on("draw.update", async (e) => {
      const feature = e.features[0];
      const id = feature.id;
      const coords = feature.geometry.coordinates;
      const type = feature.geometry.type.toLowerCase();

      try {
        await updateRoute(id, type, coords);
        alert("Route updated.");
      } catch (err) {
        console.error("Failed to update route:", err);
      }
    });

    map.on("draw.delete", async (e) => {
      for (const feature of e.features) {
        await deleteRoute(feature.id);
      }
      alert("Route deleted.");
    });

    mapRef.current = map;
  }, []);

  const startSimulation = async () => {
    await fetch("http://localhost:5050/startSimulation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Evacuation Simulation Started",
        body: "The campus evacuation simulation has started. Please complete your assigned task."
      })
    });
    alert("Everyone has been notified about simulation.");
  };

  return (
    <div>
      <h2 style={{ padding: "1rem" }}>Admin Route & Sector Management</h2>

      <button onClick={startSimulation} style={{ marginRight: "1rem" }}>
        Start Simulation
      </button>
      <button onClick={() => navigate("/manage-user")} style={{ marginRight: "1rem" }}>
        Manage Users
      </button>
      <button onClick={() => navigate("/manage-sector")}>
        Manage Sectors (Blocks)
      </button>

      <div id="admin-map" style={{ width: "100%", height: "80vh", marginTop: "1rem" }} />
    </div>
  );
};

export default AdminDashboard;
