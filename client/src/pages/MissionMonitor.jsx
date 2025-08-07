// import React, { useEffect, useState } from "react";
// import { db } from "../firebase/routeService";
// import { getDocs, collection, onSnapshot } from "firebase/firestore";
// import MissionStatusPanel from "../components/MissionStatusPanel";

// const MissionMonitor = () => {
//   const [missions, setMissions] = useState([]);
//   const [users, setUsers] = useState([]);
//   const [routes, setRoutes] = useState([]);

//   useEffect(() => {
//     const fetchData = async () => {
//       const usersSnap = await getDocs(collection(db, "users"));
//       const routesSnap = await getDocs(collection(db, "routes"));
//       setUsers(usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
//       setRoutes(routesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
//     };
//     fetchData();

//     const unsubWarden = onSnapshot(collection(db, "warden_missions"), (snap) => {
//       const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
//       setMissions(prev => [...prev.filter(m => !m.id.startsWith("warden")), ...data]);
//     });

//     const unsubMarshal = onSnapshot(collection(db, "marshal_missions"), (snap) => {
//       const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
//       setMissions(prev => [...prev.filter(m => !m.id.startsWith("marshal")), ...data]);
//     });

//     return () => {
//       unsubWarden();
//       unsubMarshal();
//     };
//   }, []);

//   return (
//     <div className="page">
//       <h2>Mission Monitoring Panel</h2>
//       <MissionStatusPanel
//         missions={missions}
//         users={users}
//         routes={routes}
//       />
//     </div>
//   );
// };

// export default MissionMonitor;
