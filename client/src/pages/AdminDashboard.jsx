import React, { useEffect, useState, useRef } from "react";
import mapboxgl from "mapbox-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css";
import { fetchRoute ,addRouteToFirestore, updateRoute, deleteRoute } from "../firebase/routeService";
import { renderRoutesInDraw, renderRouteLabels, renderBlockInDraw, renderBlockLabels, renderRoutesOnMap } from "../utils/mapUtils";
import { useNavigate } from "react-router-dom";

mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';


const AdminDashboard = () => {
  const mapRef = useRef(null);
  const drawRef = useRef(null);
  const navigate = useNavigate();
  const [is3DView, setIs3DView] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [selectedRouteName, setSelectedRouteName] = useState("");
  const [instructionText, setInstructionText] = useState("");
  const [routesList, setRoutesList] = useState([]);

  const [message, setMessage] = useState({ text: "", type: "" });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => {
      setMessage({ text: '', type: '' });
    }, 3000);
  };

  useEffect(() => {
    const fetchAllRoutes = async () => {
      try {
        const response = await fetchRoute(); // Assuming fetchRoute gets all routes
        setRoutesList(response);
      } catch (error) {
        console.error("Error fetching routes for dropdown:", error);
      }
    };

    if (!is3DView) { // Only fetch if in 2D (edit) mode
      fetchAllRoutes();
    }
  }, [is3DView]);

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
        const instructions = prompt("Enter instructions for this evacuation route: ")

        if (!name) {
          showMessage("Route name is required.", "error");
          draw.delete(e.features[0].id);
          return;
        };
        if (!instructions) {
          showMessage("Instructions are required.", "error");
          draw.delete(e.features[0].id);
          return;
        };

        try {
          await addRouteToFirestore(type.toLowerCase(), coords, name, instructions);
          alert("Route saved successfully!");
          initializeMap(is3DView); // Reinitialize map to show new route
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
        const instructions = feature.properties.instructions || "No instructions provided."

        console.log("Update event - Feature ID:", id, "Type:", type); // Debug log

        try {
          await updateRoute(id, type, coords, instructions);
          alert("Route updated.");
          initializeMap(is3DView);
        } catch (error) {
          console.error("Error updating route:", error);
          alert("Failed to update route.");
        }
      });

      //for deleting route
      map.on("draw.delete", async (e) => {
        for (const feature of e.features) {
          await deleteRoute(feature.id);
          initializeMap(is3DView);
        }
        alert("Route deleted.");
      });

      map.on("click", "route-label-0", (e) => { // Assuming 'route-label-0' is a generic route layer or you iterate layers
        const feature = e.features[0];
        if (feature && feature.properties.routeId) {
          setSelectedRouteId(feature.properties.routeId);
          setSelectedRouteName(feature.properties.name);
          setInstructionText(feature.properties.instructions || "No instructions provided.");
        }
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

  const handleUpdateInstruction = async () => {
    if (!selectedRouteId || !instructionText.trim()) {
      showMessage("Please select a route and enter instructions.", "error");
      return;
    }

    try {
      const routeToUpdate = routesList.find(r => r.id === selectedRouteId);
      if (routeToUpdate) {
        await updateRoute(selectedRouteId, routeToUpdate.type, routeToUpdate.coordinates, instructionText);
        showMessage("Route instructions updated successfully!", "success");
        initializeMap(is3DView);
        setSelectedRouteId(null);
        setSelectedRouteName("");
        setInstructionText("");
      } else {
        showMessage("Selected route not found.", "error");
      }
    } catch (error) {
      console.error("Error updating route instruction:", error);
      showMessage("Failed to update route instruction.", "error");
    }
  };
  return (
    <div>
      {message.text && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 p-4 rounded-md shadow-lg z-50 ${message.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
          {message.text}
        </div>
      )}
      <div style={{ padding: "1rem", display: "flex", alignItems: "center", gap: "1rem" }}>
        <h2 style={{ padding: "1rem" }}>Admin Route Management</h2>
        <button className="toggle-view-button" onClick={toggleView}>
          {is3DView ? "Switch to 2D (Edit Mode)" : "Switch to 3D (View Mode)"}
        </button>
        <button onClick={startSimulation}>Start Simulation</button>
        <button onClick={() => navigate("/manage-user")}>Manage Users</button>
      </div>
      <div style={{ padding: "1rem", margin: "1rem 0" }}>
        <h3 style={{ marginBottom: "1rem" }}>Edit instructions for routes</h3>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <select
            value={selectedRouteId || ""}
            onChange={(e) => {
              const selected = routesList.find(route => route.id === e.target.value);
              setSelectedRouteId(selected ? selected.id : null);
              setSelectedRouteName(selected ? selected.name : "");
              setInstructionText(selected ? selected.instructions : "");
            }}
            style={{ padding: "0.5rem", borderRadius: "4px", border: "1px solid #ccc" }}
          >
            <option value="">Select a Route</option>
            {routesList.map(route => (
              <option key={route.id} value={route.id}>{route.name}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Instruction"
            value={instructionText}
            onChange={(e) => setInstructionText(e.target.value)}
            style={{ flexGrow: 1, padding: "0.5rem", borderRadius: "4px", border: "1px solid #ccc" }}
          />
          <button className="update-instruction-button"
            onClick={handleUpdateInstruction}
            disabled={!selectedRouteId || !instructionText.trim()}
          >
            Update
          </button>
        </div>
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
