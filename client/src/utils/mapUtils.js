import { getDocs, collection } from "firebase/firestore";
import { db } from "../firebase/routeService";

// For viewing assigned polygon sectors on map
export const renderRoutesOnMap = async (map, currentUserId = null) => {
  try {
    const sectorSnap = await getDocs(collection(db, "sectors"));
    const missionSnap = await getDocs(collection(db, "warden_missions"));

    const sectors = sectorSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const missions = missionSnap.docs.map(doc => doc.data());

    sectors.forEach((sector, index) => {
      const sourceId = `sector-${index}`;
      const mission = missions.find(m => m.userId === currentUserId && m.routeId === sector.id);
      const status = mission?.status || "Pending";

      const geojson = {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: JSON.parse(sector.coordinates)
            },
            properties: {
              name: sector.name || `Sector ${index + 1}`,
              status
            }
          }
        ]
      };

      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, { type: "geojson", data: geojson });

        map.addLayer({
          id: `sector-layer-${index}`,
          type: "fill",
          source: sourceId,
          paint: {
            "fill-color": [
              "match",
              ["get", "status"],
              "In Progress", "#00FF00",      // green
              "Help Needed", "#0000FF",       // blue
              "Completed", "#999999",         // gray
              "Pending", "#FF0000",           // red
              "#FF0000"                       // fallback
            ],
            "fill-opacity": 0.5
          }
        });

        map.addLayer({
          id: `sector-label-${index}`,
          type: "symbol",
          source: sourceId,
          layout: {
            "text-field": ["get", "name"],
            "text-size": 14,
            "text-anchor": "center"
          },
          paint: {
            "text-color": "#000000"
          }
        });
      }
    });
  } catch (error) {
    console.error("Error rendering sectors on map:", error);
  }
};
// Admin edit mode: allows drawing sectors
export const renderRoutesInDraw = async (map, draw) => {
  const snap = await getDocs(collection(db, "sectors"));
  const sectors = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  sectors.forEach((sector) => {
    draw.add({
      id: sector.id,
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: JSON.parse(sector.coordinates)
      },
      properties: {
        name: sector.name || "Unnamed"
      }
    });
  });
};

// View sector names only 
export const renderRouteLabels = async (map) => {
  try {
    const snap = await getDocs(collection(db, "sectors"));
    const sectors = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    sectors.forEach((sector, index) => {
      const sourceId = `label-source-${index}`;

      const geojson = {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            geometry: {
              type: "Polygon",
              coordinates: JSON.parse(sector.coordinates)
            },
            properties: {
              name: sector.name || `Sector ${index + 1}`
            }
          }
        ]
      };

      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, { type: "geojson", data: geojson });

        map.addLayer({
          id: `label-layer-${index}`,
          type: "symbol",
          source: sourceId,
          layout: {
            "text-field": ["get", "name"],
            "text-size": 14,
            "text-anchor": "center"
          },
          paint: {
            "text-color": "#000000"
          }
        });
      }
    });
  } catch (error) {
    console.error("Error rendering sector labels:", error);
  }
};
