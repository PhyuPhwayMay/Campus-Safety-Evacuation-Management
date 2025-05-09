import { getFirestore, collection, addDoc } from "firebase/firestore";
import { app } from "./config";

const db = getFirestore(app);

export const addRouteToFirestore = async (type, coords) => {
  return await addDoc(collection(db, "routes"), {
    type,
    coordinates: JSON.stringify(coords),
    timestamp: new Date()
  });
};

export {db};