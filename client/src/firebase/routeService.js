import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  query,
  where,
  writeBatch
} from "firebase/firestore";

import { app } from "./config";

const db = getFirestore(app);

// ROUTES
export const addRouteToFirestore = async (type, coords, name, instructions) => {
  return await addDoc(collection(db, "routes"), {
    type,
    coordinates: JSON.stringify(coords),
    name,
    instructions,
    assignedMarshal: [],
    status: "Pending",
    timestamp: new Date()
  });
};

export const fetchRoute = async () => {
  const snapshot = await getDocs(collection(db, "routes"));
  const routes = [];
  snapshot.forEach(doc => {
    const data = doc.data();
    routes.push({
      id: doc.id,
      ...data,
      coordinates: JSON.parse(data.coordinates)
    });
  });
  return routes;
};

//function for updating routes
export const updateRoute = async (id, type, coords, instructions) => {
  await updateDoc(doc(db, "routes", id), {
    type,
    coordinates: JSON.stringify(coords),
    instructions: instructions,
    timestamp: new Date()
  });

  const missions = await getDocs(collection(db, "marshal_missions"));
  const relatedMissions = missions.docs.filter(doc => doc.data().routeId === id);

  for (const mission of relatedMissions) {
    const { assignedIndex, userId } = mission.data();

    //for case where the coordinates got lesser
    if (assignedIndex >= coords.length) {
      await updateDoc(doc(db, "marshal_missions", mission.id), {
        assignedPoint: null
      });
      await updateDoc(doc(db, "users", userId), {
        assignedRoute: null,
        assignedIndex: null,
        assignedPoint: null
      });
      continue;
    }

    const point = coords[assignedIndex];

    await updateDoc(doc(db, "marshal_missions", mission.id), {
      assignedPoint: point,
      coordinates: deleteField()
    });

    await updateDoc(doc(db, "users", userId), {
      assignedPoint: point
    })
  }


};

//function for deleting routes
export const deleteRoute = async (id) => {

  const missions = await getDocs(collection(db, "marshal_missions"));
  const relatedMissions = missions.docs.filter(doc => doc.data().routeId === id);

  for (const mission of relatedMissions){
    const {userId} = mission.data();

    await updateDoc(doc(db, "users", userId), {
      assignedRoute: null,
      assignedIndex: null,
      assignedPoint: null
    })

    await deleteDoc(doc(db, "marshal_missions", mission.id));
  }
  await deleteDoc(doc(db, "routes", id));
};


//SECTORS (used for warden)
export const addSectorToFirestore = async (name, coords, level) => {

  return await addDoc(collection(db, "sectors"), {
    name,
    type: "polygon",
    coordinates: JSON.stringify(coords),
    assignedWarden: [],
    level,
    status: "Pending",
    timestamp: new Date()
  });
};

export const fetchSectors = async () => {
  const snapshot = await getDocs(collection(db, "sectors"));
  const sectors = [];
  snapshot.forEach(doc => {
    const data = doc.data();
    sectors.push({
      id: doc.id,
      ...data,
      coordinates: JSON.parse(data.coordinates)
    });
  });
  return sectors;
};

export const updateSector = async (id, updates) => {
  await updateDoc(doc(db, "sectors", id), {
    ...updates,
    timestamp: new Date()
  });
};

export const deleteSector = async (id) => {
  const missionsRef = collection(db, "warden_missions");
  const qBySector  = query(missionsRef, where("sectorId", "==", id));
  const qByRouteId = query(missionsRef, where("routeId", "==", id)); // legacy fallback

  const [snap1, snap2] = await Promise.all([getDocs(qBySector), getDocs(qByRouteId)]);

  const seen = new Set();
  const related = [...snap1.docs, ...snap2.docs].filter(d => !seen.has(d.id) && seen.add(d.id));

  const batch = writeBatch(db);
  for (const m of related) {
    const data = m.data();
    if (data?.userId) {
      batch.update(doc(db, "users", data.userId), {
        assignedRoute: null,
        assignedSector: null,
        assignedIndex: null,
        assignedPoint: null
      });
    }
    batch.delete(doc(db, "warden_missions", m.id));
  }
  batch.delete(doc(db, "sectors", id));
  await batch.commit();
};



export const assignWardenToSector = async (sectorId, userId) => {
  const sectorRef = doc(db, "sectors", sectorId);
  const sectorDoc = await getDoc(sectorRef);
  const existing = sectorDoc.exists() ? sectorDoc.data().assignedWarden || [] : [];

  if (!existing.includes(userId)) {
    await updateDoc(sectorRef, {
      assignedWarden: [...existing, userId]
    });
  }
};

export const updateSectorStatus = async (sectorId, status) => {
  await updateDoc(doc(db, "sectors", sectorId), {
    status,
    timestamp: new Date()
  });
};

export { db };