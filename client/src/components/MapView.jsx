import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import '../css/MapView.css';
import { renderBlockOnMap, renderRoutesOnMap } from '../utils/mapUtils';

mapboxgl.accessToken = 'pk.eyJ1IjoiaHN1LXlhdGktd2lubiIsImEiOiJjbWE2Nm14NWUwcW9uMnBwdzQ0Z2d0dDY1In0.I3dW5Yo8P2jAR4Uyobccaw';

const MapView = () => {
  const mapContainer = useRef(null);
  const map = useRef(null);

  useEffect(() => {
    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [103.9326, 1.3455],
      zoom: 16,
    });

    map.current.addControl(new mapboxgl.NavigationControl());

    map.current.on('load', () => {
      renderRoutesOnMap(map.current);
      renderBlockOnMap(map.current);
    });
  }, []);

  return <div ref={mapContainer} className="map-container" />;
};

export default MapView;
