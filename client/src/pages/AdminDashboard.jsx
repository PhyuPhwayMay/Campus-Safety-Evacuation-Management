import React, { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";
import { addRouteToFirestore, updateRoute, deleteRoute } from "../firebase/routeService";
import { renderRoutesInDraw, renderRouteLabels, renderBlockInDraw, renderBlockLabels } from "../utils/mapUtils";
import { useNavigate } from "react-router-dom";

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

    // Add Draw controls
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

    //Load saved routes
    map.on("load", async () => {
      await renderRoutesInDraw(map, draw);
      await renderRouteLabels(map);
      await renderBlockInDraw(map, draw);
      await renderBlockLabels(map);
    });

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

      await updateRoute(id, type, coords);
      alert("Route updated.");
    });

    //for deleting route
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
    })
    alert("Everyone has been notified about simulation.")
  }
  return (
    <div>
      <h2 style={{ padding: "1rem" }}>Admin Route Management</h2>
      <button onClick={startSimulation}>Start Simulation</button>
      <button onClick={() => navigate("/manage-user")}>Manage Users</button>
      <div id="admin-map" style={{ width: "100%", height: "80vh" }} />
    </div>
  );
};

export default AdminDashboard;
