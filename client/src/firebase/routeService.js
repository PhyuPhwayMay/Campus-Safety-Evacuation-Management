import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc
} from "firebase/firestore";
import { app } from "./config";

const db = getFirestore(app);

// 🔹 ROUTES
export const addRouteToFirestore = async (type, coords, name) => {
  return await addDoc(collection(db, "routes"), {
    type,
    coordinates: JSON.stringify(coords),
    name,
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

export const updateRoute = async (id, type, coords) => {
  await updateDoc(doc(db, "routes", id), {
    type,
    coordinates: JSON.stringify(coords),
    timestamp: new Date()
  });
};

export const deleteRoute = async (id) => {
  await deleteDoc(doc(db, "routes", id));
};

// 🔸 SECTORS (used for warden)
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
  await deleteDoc(doc(db, "sectors", id));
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
