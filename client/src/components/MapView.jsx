import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import '../css/MapView.css';
import { renderBlockOnMap, renderRoutesOnMap } from '../utils/mapUtils';
mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';
const MapView = ({ enabled3D = false, role = null, routeId = null, assignedPoint = null, onMapLoad = null }) => {
  const mapRef = useRef(null);
  const assignedMarkerRef = useRef(null);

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

    map.on('load', () => {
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
        })
      }
      renderRoutesOnMap(map, { enabled3D }, routeId);
      if (role !== "marshal" && role !== "marshal leader") {
        renderBlockOnMap(map);
      }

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

  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current;

    if (enabled3D) {
      // Switch to 3D
      map.easeTo({
        pitch: 60,
        bearing: 40,
        duration: 1000
      });

      // Add 3D elements if not already added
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
      // Switch to 2D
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
  }, [enabled3D]);

  useEffect(() => {
    if (!mapRef.current || !assignedPoint) return;

    // Remove previous marker if exists
    if (assignedMarkerRef.current) {
      assignedMarkerRef.current.remove();
    }

    // Add new marker
    const marker = new mapboxgl.Marker({ color: "green" })
      .setLngLat(assignedPoint)
      .setPopup(new mapboxgl.Popup().setText("Your Assigned Point"))
      .addTo(mapRef.current);

    assignedMarkerRef.current = marker;

    // Fly to the assigned point
    mapRef.current.flyTo({ center: assignedPoint, zoom: 17 });
  }, [assignedPoint]);


  return <div id="map-container" className="map-container" />;
};

export default MapView;
