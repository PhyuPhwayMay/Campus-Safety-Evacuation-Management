import { fetchRoute } from "../firebase/routeService";

//For viewing only
export const renderRoutesOnMap = async (map, assignedRouteId = null) => {
  try {
    const routes = await fetchRoute();

    //turning the data into geojson
    routes.forEach((route, index) => {
      console.log("Rendering route:", route.name);
      const sourceId = `saved-route-${index}`;
      const isAssigned = assignedRouteId && route.id === assignedRouteId;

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

      //checks to avoid duplicate sourceId
      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, { type: "geojson", data: geojson });

        //adding layer to render the route data
        map.addLayer({
          id: `route-layer-${index}`,
          type: route.type === "linestring" ? "line" : "fill",
          source: sourceId,
          paint: route.type === "linestring"
            ? { "line-color": isAssigned? "#00FF00" : "#ff0000", "line-width": 4 }
            : { "fill-color": isAssigned? "#00FF00" : "#ff0000", "fill-opacity": 0.5 }
        });

        //rendering the name of route
        map.addLayer({
          id: `route-label-${index}`,
          type: "symbol",
          source: sourceId,
          layout: {
            "text-field": ["get", "name"],
            "text-size": 14,
            "text-anchor": "center",
            "symbol-placement": "line"
          },
          paint: {
            "text-color": "#000000"
          }
        });
      }
    });
  } catch (error) {
    console.error("Error rendering routes on map:", error);
  }
};

//for view, editing, deleting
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
        name: route.name || "Unnamed"
      }
    });
  });
};

//for viewing labels in admin dashboard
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