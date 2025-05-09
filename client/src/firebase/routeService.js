import { getFirestore, collection, addDoc, getDocs, doc} from "firebase/firestore";
import { app } from "./config";

const db = getFirestore(app);

//add function
export const addRouteToFirestore = async (type, coords) => {
  return await addDoc(collection(db, "routes"), {
    type,
    coordinates: JSON.stringify(coords),
    timestamp: new Date()
  });
};

//fetch function
export const fetchRoute = async()=>{
  const snapshot = await getDocs(collection(db, "routes"));
  const routes=[];
  snapshot.forEach(doc=>{
    const data = doc.data();
    routes.push({
      id: doc.id,
      type: data.type,
      coordinates: JSON.parse(data.coordinates),
    });
  });
  return routes;
}

export {db};