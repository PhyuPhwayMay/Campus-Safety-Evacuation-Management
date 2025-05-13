import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc} from "firebase/firestore";
import { app } from "./config";

const db = getFirestore(app);

//add function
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

//fetch function
export const fetchRoute = async()=>{
  const snapshot = await getDocs(collection(db, "routes"));
  const routes=[];
  snapshot.forEach(doc=>{
    const data = doc.data();
    routes.push({
      id: doc.id,
      type: data.type,
      name: data.name,
      status: data.status,
      assignedTo: data.assignedTo,
      coordinates: JSON.parse(data.coordinates),
    });
  });
  return routes;
}

//update function
export const updateRoute = async (id, type, coords) =>{
  await updateDoc(doc(db, "routes", id),{
    type,
    coordinates: JSON.stringify(coords),
    timestamp: new Date()
  });
};

//delete function 
export const deleteRoute= async (id) => {
  await deleteDoc(doc(db, "routes", id));
};

export {db};