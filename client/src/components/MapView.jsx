import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import '../css/MapView.css';
import { renderBlockOnMap, renderRoutesOnMap } from '../utils/mapUtils';

mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';

const MapView = ({ enabled3D = false, role = null, routeId = null, assignedPoint = null, onMapLoad = null }) => {
  const mapRef = useRef(null);
  const [selectedInstruction, setSelectedInstruction] = useState(null);
  const assignedMarkerRef = useRef(null);

  // Helper function to clear existing route layers and sources
  const clearRoutes = (map) => {
    const layers = map.getStyle().layers;
    const sources = map.getStyle().sources;

    layers.forEach(layer => {
      if (layer.id.includes('route-layer') || layer.id.includes('route-label')) {
        map.removeLayer(layer.id);
      }
    });

    Object.keys(sources).forEach(sourceId => {
      if (sourceId.includes('saved-route') || sourceId.includes('label-source')) {
        map.removeSource(sourceId);
      }
    });
  };

  // Helper function to render all map content
  const renderMapContent = async (map, is3D) => {
    try {
      console.log("Rendering map content, 3D:", is3D);

      // Clear existing routes first
      clearRoutes(map);

      // Wait a bit for clearing to complete
      setTimeout(async () => {
        // Render routes with current 3D state
        await renderRoutesOnMap(map, { enabled3D: is3D }, routeId, setSelectedInstruction);

        // Render blocks if needed
        if (role !== "marshal" && role !== "marshal leader") {
          await renderBlockOnMap(map);
        }

        console.log("Map content rendered successfully");
      }, 100);

    } catch (error) {
      console.error("Error rendering map content:", error);
    }
  };

  // Initial map setup
  useEffect(() => {

    if (mapRef.current) return;

    const map = new mapboxgl.Map({
      container: "map-container",
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [103.9326, 1.3455],
      zoom: 16,
      pitch: enabled3D ? 60 : 0,
      bearing: enabled3D ? 40 : 0
    });

    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    map.on('load', async () => {
      console.log("Map loaded, enabled3D:", enabled3D);

      if (enabled3D) {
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
      }

      // Render map content
      await renderMapContent(map, enabled3D);

      // Temporary: Test if map clicks work at all
      map.on('click', (e) => {
        console.log('Map clicked at:', e.lngLat);
      });

      if (onMapLoad) {
        onMapLoad(map);
      }
    });

    return () => {
      if (assignedMarkerRef.current) {
        assignedMarkerRef.current.remove();
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Handle 2D/3D view switching
  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current;

    //for 3D view
    if (enabled3D) {
      map.easeTo({
        pitch: 60,
        bearing: 40,
        duration: 1000
      });

      //3D elements
      if (!map.getSource('mapbox-dem')) {
        map.addSource('mapbox-dem', {
          type: 'raster-dem',
          url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
          tileSize: 512,
          maxzoom: 14,
        });
        map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });
      }

      if (!map.getLayer('3D-buildings')) {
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
      }
    } else {
      // 2D view
      map.easeTo({
        pitch: 0,
        bearing: 0,
        duration: 1000
      });

      // Remove 3D elements
      if (map.getLayer('3D-buildings')) {
        map.removeLayer('3D-buildings');
      }
      if (map.getSource('mapbox-dem')) {
        map.setTerrain(null);
        map.removeSource('mapbox-dem');
      }
    }

    setTimeout(() => {
      renderMapContent(map, enabled3D);
    }, 1100);

  }, [enabled3D, role, routeId]);

  // For handling assigned point marker for marshals
  useEffect(() => {

    if (!mapRef.current || !assignedPoint) return;

    if (assignedMarkerRef.current) {
      assignedMarkerRef.current.remove();
    }

    const marker = new mapboxgl.Marker({ color: "green" })
      .setLngLat(assignedPoint)
      .setPopup(new mapboxgl.Popup().setText("Your Assigned Point"))
      .addTo(mapRef.current);

    assignedMarkerRef.current = marker;

    //Fly to the assigned point
    mapRef.current.flyTo({ center: assignedPoint, zoom: 17 });
  }, [assignedPoint]);

  useEffect(() => {
    console.log("MapView: selectedInstruction state updated to:", selectedInstruction);
  }, [selectedInstruction]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {selectedInstruction && (
        <div style={{
          position: "absolute",
          top: "10px",
          left: "10px",
          backgroundColor: "white",
          padding: "12px 16px",
          borderRadius: "8px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
          maxWidth: "300px",
          zIndex: 10
        }}>
          <button
            onClick={() => setSelectedInstruction(null)}
            style={{
              position: "absolute",
              top: "5px",
              right: "5px",
              background: "none",
              border: "none",
              fontSize: "16px",
              cursor: "pointer",
              color: "#888"
            }}
          >
            &times;
          </button>
          <strong style={{ color: 'black' }}>{selectedInstruction.name}</strong>
          <p style={{ marginTop: "8px", color: "#555", whiteSpace: "pre-wrap" }}>
            {selectedInstruction.instructions}
          </p>
        </div>
      )}
      <div id="map-container" className="map-container" />
    </div>
  );
};

export default MapView;