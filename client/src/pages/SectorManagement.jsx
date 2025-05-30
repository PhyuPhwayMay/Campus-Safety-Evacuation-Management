import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import MapboxDraw from "@mapbox/mapbox-gl-draw";
import { useNavigate } from "react-router-dom";

import {
  fetchSectors,
  addSectorToFirestore,
  updateSector,
  deleteSector
} from "../firebase/routeService";

import { renderBlockInDraw } from "../utils/mapUtils";

mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';

const SectorManagement = () => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const draw = useRef(null);
  const [sectors, setSectors] = useState([]);
  const navigate = useNavigate(); // ✅ Correct placement inside component

  useEffect(() => {
    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v11",
      center: [103.9326, 1.3455],
      zoom: 16,
    });

    const drawControl = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: true,
        trash: true
      }
    });

    draw.current = drawControl;
    map.current.addControl(drawControl);

    map.current.on("load", async () => {
      const loadedSectors = await fetchSectors();
      setSectors(loadedSectors);
      renderBlockInDraw(map.current, drawControl);
    });

    map.current.on("draw.create", async (e) => {
      const coords = e.features[0].geometry.coordinates;
      const name = prompt("Enter Block Name:");
      const level = prompt("Enter Block Level (e.g. 4 or All):");

      if (!name) return;

      await addSectorToFirestore(name, coords, level || "All");
      alert("Sector created");
    });

    map.current.on("draw.update", async (e) => {
      const feature = e.features[0];
      const id = feature.id;
      const newCoords = feature.geometry.coordinates;
      const name = prompt("Update name:", feature.properties.name);
      const level = prompt("Update level:", feature.properties.level || "All");

      await updateSector(id, {
        name: name || "Unnamed",
        level: level || "All",
        coordinates: JSON.stringify(newCoords),
      });

      alert("Sector updated");
    });

    map.current.on("draw.delete", async (e) => {
      for (const feature of e.features) {
        await deleteSector(feature.id);
      }
      alert("Sector(s) deleted");
    });
  }, []);

  return (
    <div>
      <h2 style={{ textAlign: "center" }}>Sector Management</h2>
      {/* ✅ Back button placed properly */}
      <button onClick={() => navigate("/wardenleader")} style={{ margin: "1rem" }}>
        ← Back to Warden Leader Dashboard
      </button>
      <div ref={mapContainer} style={{ height: "80vh", width: "100%" }} />
    </div>
  );
};

export default SectorManagement;
