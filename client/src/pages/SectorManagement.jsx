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
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); 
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
      try {
        const loadedSectors = await fetchSectors();
        setSectors(loadedSectors);
        renderBlockInDraw(map.current, drawControl);
        setLoading(false);
      } catch (error) {
        console.error("Error loading sectors:", error);
        setLoading(false);
      }
    });
 

    //create
    map.current.on("draw.create", async (e) => {
      const coords = e.features[0].geometry.coordinates;
      const name = prompt("Enter Block Name:");
      const level = prompt("Enter Block Level (e.g. 4 or All):");

     if (!name) {
        drawControl.delete(e.features[0].id);
        return;
      }

      try {
        await addSectorToFirestore(name, coords, level || "All");
        alert("Sector created successfully!");
const updatedSectors = await fetchSectors();
        setSectors(updatedSectors);
      } catch (error) {
        console.error("Error creating sector:", error);
        alert("Failed to create sector.");
        drawControl.delete(e.features[0].id);
      }
    });

    //update
  map.current.on("draw.update", async (e) => {
      const feature = e.features[0];
      const id = feature.id;
      const newCoords = feature.geometry.coordinates;
      const currentName = feature.properties?.name || "Unnamed";
      const currentLevel = feature.properties?.level || "All";
      
      const name = prompt("Update name:", currentName);
      const level = prompt("Update level:", currentLevel);

      if (!name) {
        alert("Name cannot be empty.");
        return;
      }

      try {
        await updateSector(id, {
          name: name,
          level: level || "All",
          coordinates: JSON.stringify(newCoords),
        });

        alert("Sector updated successfully!");
        
        // Refresh sectors list
        const updatedSectors = await fetchSectors();
        setSectors(updatedSectors);
      } catch (error) {
        console.error("Error updating sector:", error);
        alert("Failed to update sector.");
      }
    });

    //delete
    map.current.on("draw.delete", async (e) => {
      const deletedFeatures = e.features;
      
      try {
        for (const feature of deletedFeatures) {
          await deleteSector(feature.id);
        }
        alert(`${deletedFeatures.length} sector(s) deleted successfully!`);
        
        const updatedSectors = await fetchSectors();
        setSectors(updatedSectors);
      } catch (error) {
        console.error("Error deleting sector(s):", error);
        alert("Failed to delete sector(s).");
      }
    });
  }, []);

  
  return (
    <div>
      <h2 style={{ textAlign: "center" }}>Sector Management</h2>
      <button onClick={() => navigate("/admin")} style={{ margin: "1rem" }}>
        ← Back to Admin Dashboard
      </button>
      <div ref={mapContainer} style={{ height: "80vh", width: "100%" }} />
    </div>
  );
};

export default SectorManagement;
