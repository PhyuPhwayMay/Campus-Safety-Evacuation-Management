import { getDocs, collection } from "firebase/firestore";
import { db } from "../firebase/routeService";
import { fetchRoute } from "../firebase/routeService";
import mapboxgl from "mapbox-gl";

// For viewing assigned polygon sectors on map
export const renderBlockOnMap = async (map, currentUserId = null) => {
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
              name: `${sector.name} (Level ${sector.level || "All"})`,
              status: status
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
              "In Progress", "#00FF00",     // Green
              "Help Needed", "#0000FF",      // Blue
              "Completed", "#999999",        // Gray
              "Pending", "#FF0000",          // Red
              "#FF0000"                      // Default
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
export const renderBlockInDraw = async (map, draw) => {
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
        name: `${sector.name} (Level ${sector.level || "All"})`
      }
    });
  });
};

// View sector names only
export const renderBlockLabels = async (map) => {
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
              name: `${sector.name} (Level ${sector.level || "All"})`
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

export const normaliseCoords = (rawCoords, { enabled3D, defaultZ = 0, routeElevation = 20 }) => {
  if (!enabled3D) {
    return rawCoords.map(c => c.slice(0, 2));
  }

  const result = [];

  rawCoords.forEach((c, index) => {
    if (c.length === 2) {
      const [lng, lat] = c;

      if (index === 0) {
        result.push([lng, lat, routeElevation]);
        result.push([lng, lat, defaultZ]);
      } else {
        result.push([lng, lat, defaultZ]);
      }
    } else {
      result.push(c);
    }
  });

  return result;
};


// Render evacuation routes (marshal only)
export const renderRoutesOnMap = async (map, { enabled3D = false }, assignedRouteId = null, setSelectedInstruction = null) => {
  try {
    const routes = await fetchRoute();

    routes.forEach((route, index) => {
      const coords = normaliseCoords(route.coordinates, { enabled3D });
      console.log(`Route ${route.id || index} normalized coordinates:`, coords);
      const sourceId = `saved-route-${index}`;
      const isAssigned = assignedRouteId && route.id === assignedRouteId;

      const geojson = {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            geometry: {
              type: route.type === "linestring" ? "LineString" : "Polygon",
              coordinates: coords
            },
            properties: {
              name: route.name || `Route ${index + 1}`,
              instructions: route.instructions || "No instructions provided.",
              routeId: route.id
            }
          }
        ]
      };

      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, { type: "geojson", data: geojson, lineMetrics: true });

        map.addLayer({
          id: `route-layer-${index}`,
          type: route.type === "linestring" ? "line" : "fill",
          source: sourceId,
          layout: route.type === "linestring" ? {
            "line-join": "round",
            "line-cap": "round",
            //"line-z-offset": 20,
            "line-elevation-reference": "ground"
          } : {},
          paint: route.type === "linestring"
            ? { "line-color": isAssigned ? "#00FF00" : "#FF0000", "line-width": 4 }
            : { "fill-color": isAssigned ? "#00FF00" : "#FF0000", "fill-opacity": 0.5 }
        });

        map.addLayer({
          id: `route-label-${index}`,
          type: "symbol",
          source: sourceId,
          layout: {
            "text-field": ["get", "name"],
            "text-size": 14,
            "text-anchor": "center",
            "symbol-placement": route.type === "linestring" ? "line" : "point"
          },
          paint: {
            "text-color": "#000000"
          }
        });
        
        map.on("click", `route-layer-${index}`, (e) => {
          const feature = e.features[0];
          const name = feature.properties.name;
          console.log(`Route clicked: ${name}`);
          const instructions = feature.properties.instructions || "No instructions provided.";

          if (setSelectedInstruction) {
            setSelectedInstruction({
              name,
              instructions
            });
          }
        })

        map.on("mouseenter", `route-layer-${index}`, () => {
          map.getCanvas().style.cursor = 'pointer';
        });

        map.on("mouseleave", `route-layer-${index}`, () => {
          map.getCanvas().style.cursor = '';
        });
      }
    });
  } catch (error) {
    console.error("Error rendering routes on map:", error);
  }
};

export const renderRoutesInDraw = async (map, draw) => {
  const routes = await fetchRoute();
  routes.forEach((route) => {
    draw.add({
      id: route.id,
      type: "Feature",
      geometry: {
        type: route.type === "linestring" ? "LineString" : "Polygon",
        coordinates: route.coordinates
      },
      properties: {
        id: route.id,
        name: route.name || "Unnamed",
        instructions: route.instructions || "No instructions provided."
      }
    });
  });
};

export const renderRouteLabels = async (map) => {
  try {
    const routes = await fetchRoute();
    routes.forEach((route, index) => {
      const sourceId = `label-source-${index}`;

      const geojson = {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            geometry: {
              type: route.type === "linestring" ? "LineString" : "Polygon",
              coordinates: route.coordinates
            },
            properties: {
              name: route.name || `Route ${index + 1}`
            }
          }
        ]
      };

      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, { type: "geojson", data: geojson });

        map.addLayer({
          id: `route-label-${index}`,
          type: "symbol",
          source: sourceId,
          layout: {
            "text-field": ["get", "name"],
            "text-size": 14,
            "text-anchor": "center",
            "symbol-placement": route.type === "linestring" ? "line" : "point"
          },
          paint: {
            "text-color": "#000000"
          }
        });
      }
    });
  } catch (error) {
    console.error("Error rendering route labels:", error);
  }
};