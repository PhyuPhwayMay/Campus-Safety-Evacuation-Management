import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import '../css/MapView.css';
import { renderBlockOnMap, renderRoutesOnMap } from '../utils/mapUtils';
mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';
const MapView = () => {
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current) return;

    const map = new mapboxgl.Map({
      container: "map-container",
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [103.9326, 1.3455],
      zoom: 16,
    });

    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    map.on('load', () => {
      renderRoutesOnMap(map);
      renderBlockOnMap(map);
    });
  }, []);

  return <div id="map-container" className="map-container" />;
};

export default MapView;
