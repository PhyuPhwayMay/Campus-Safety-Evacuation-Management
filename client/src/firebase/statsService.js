import {
    getFirestore,
    collection,
    onSnapshot,
    where,
    query,
} from "firebase/firestore";
import { app } from "./config";

const db = getFirestore(app);

//function for retrieving how many marshals are left unassigned
export const marshalAssignment = (callback) => {
    const q = query(collection(db, "users"), where("role", "==", "marshal"));

    const unsub = onSnapshot(q, (snapshot) => {
        let assigned = 0;
        let unassigned = 0;
        snapshot.forEach((doc) => {
            const user = doc.data();
            if (user.assignedRoute) {
                assigned++;
            } else {
                unassigned++;
            }
        });

        callback({ assigned, unassigned });
    });

    return unsub;
}

//function for monitoring marshals' mission performance
export const marshalStatus = (callback) => {
    const q = query(collection(db, "marshal_missions"));

    const unsub = onSnapshot(q, (snapshot) => {
        let inProgress = 0;
        let completed = 0;
        let helpNeeded = 0;
        snapshot.forEach((doc) => {
            const mission = doc.data();
            if (mission.status == "Pending") {
                inProgress++;
            } else if (mission.status == "Ready") {
                completed++;
            } else if (mission.status == "Need Assistance") {
                helpNeeded++;
            }
        });

        callback({ inProgress, completed, helpNeeded });
    });

    return unsub;
}

//function to check how many routes are unattended
export const routeStats = (callback) => {
    const q = query(collection(db, "routes"))
    const unsub = onSnapshot(q, (snapshot) => {
        const labels = [];
        const assignedCounts = [];
        const availableCounts = [];

        snapshot.forEach((doc) => {
            const route = doc.data();
            labels.push(route.name || doc.id);

            let coords = [];
            try{
                coords = JSON.parse(route.coordinates || "[]");
            }catch (err){
                console.error("Invalid coordinates format in route:", route.name, err);
            }

            const requiredSlots = coords.length;
            const assigned = route.assignedMarshal ? route.assignedMarshal.length : 0;
            assignedCounts.push(assigned);
            const available = Math.max(requiredSlots - assigned, 0);
            availableCounts.push(available);
        });

        callback(
            {
                labels,
                datasets: [
                    {
                        label: "Assigned",
                        data: assignedCounts,
                        backgroundColor: "#4CAF50"
                    },
                    {
                        label: "Available",
                        data: availableCounts,
                        backgroundColor: "#FF0000"
                    }
                ]
            }
        )

    })
}

//function to check overall mission completeness of the system
export const overallCompletion = (callback) => {
  let marshalData = [];
  let wardenData = [];

  const calculate = () => {
    let total = marshalData.length + wardenData.length;
    let completed =
      marshalData.filter(m => m.status === "Ready").length +
      wardenData.filter(w => w.status === "Completed").length;

    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    callback(percent);
  };

  const unsub1 = onSnapshot(collection(db, "marshal_missions"), (snap1) => {
    marshalData = snap1.docs.map(d => d.data());
    calculate();
  });

  const unsub2 = onSnapshot(collection(db, "warden_missions"), (snap2) => {
    wardenData = snap2.docs.map(d => d.data());
    calculate();
  });

  return () => {
    unsub1();
    unsub2();
  };
};

//function for tracking mission completeness by role
export const completionByRole = (callback) => {
  let marshalData = [];
  let wardenData = [];

  const calculate = () => {
    const marshalTotal = marshalData.length;
    const marshalCompleted = marshalData.filter(m => m.status === "Ready").length;

    const wardenTotal = wardenData.length;
    const wardenCompleted = wardenData.filter(w => w.status === "Completed").length;

    callback({
      marshal: marshalTotal ? Math.round((marshalCompleted / marshalTotal) * 100) : 0,
      warden: wardenTotal ? Math.round((wardenCompleted / wardenTotal) * 100) : 0,
    });
  };

  const unsub1 = onSnapshot(collection(db, "marshal_missions"), (snap1) => {
    marshalData = snap1.docs.map(d => d.data());
    calculate();
  });

  const unsub2 = onSnapshot(collection(db, "warden_missions"), (snap2) => {
    wardenData = snap2.docs.map(d => d.data());
    calculate();
  });

  return () => {
    unsub1();
    unsub2();
  };
};

//function for monitoring warden's mission performance
export const wardenStatus = (callback) => {
  const q = query(collection(db, "warden_missions"));

  const unsub = onSnapshot(q, (snapshot) => {
    let pending = 0;
    let completed = 0;
    let helpNeeded = 0;
    let inProgress = 0;

    snapshot.forEach((doc) => {
      const mission = doc.data();
      if (mission.status === "Pending") {
        pending++;
      } else if (mission.status === "Completed") {
        completed++;
      } else if (mission.status === "Help Needed") {
        helpNeeded++;
      } else {
        inProgress++;
      }
    });

    callback({ pending, inProgress, completed, helpNeeded });
  });

  return unsub;
};

//function for checking blocks that are unattended
export const blockStats = (callback) => {
  const q = query(collection(db, "sectors"));
  const unsub = onSnapshot(q, (snapshot) => {
    const labels = [];
    const assignedCounts = [];
    const availableCounts = [];

    snapshot.forEach((doc) => {
      const block = doc.data();
      labels.push(block.name || doc.id);

      const assigned = block.assignedWarden ? block.assignedWarden.length : 0;
      const required = block.requiredWardens || 1;
      assignedCounts.push(assigned);
      availableCounts.push(Math.max(required - assigned, 0));
    });

    callback({
      labels,
      datasets: [
        {
          label: "Assigned",
          data: assignedCounts,
          backgroundColor: "#4CAF50",
        },
        {
          label: "Available",
          data: availableCounts,
          backgroundColor: "#FF0000",
        },
      ],
    });
  });

  return unsub;
};

//function for retrieving how many marshals are left unassigned 
export const wardenAssignment = (callback) => {
    const q = query(collection(db, "users"), where("role", "==", "warden"));

    const unsub = onSnapshot(q, (snapshot) => {
        let assigned = 0;
        let unassigned = 0;
        snapshot.forEach((doc) => {
            const user = doc.data();
            if (user.assignedRoute) {
                assigned++;
            } else {
                unassigned++;
            }
        });

        callback({ assigned, unassigned });
    });

    return unsub;
}

export const helpNeededDetails = (callback) => {
  const users = new Map();
  const routes = new Map(); 
  const sectors = new Map(); 

  let marshalDocs = [];
  let wardenDocs = [];

  const emit = () => {
    const marshals = marshalDocs.map((d) => {
      const m = d.data();
      const u = users.get(m.userId) || {};
      const r = routes.get(m.routeId) || {};
      return {
        id: d.id,
        role: "marshal",
        userId: m.userId,
        userName: u.name || u.email || m.userId,
        routeId: m.routeId || null,
        routeName: r.name || m.routeId || "-",
        status: m.status,
        updatedAt: m.updatedAt || m.timestamp || null,
      };
    });

    const wardens = wardenDocs.map((d) => {
      const w = d.data();
      const u = users.get(w.userId) || {};
      const sid = w.routeId || null;
      const s = sid ? (sectors.get(sid) || routes.get(sid) || {}) : {};
      return {
        id: d.id,
        role: "warden",
        userId: w.userId,
        userName: u.name || u.email || w.userId,
        routeId: sid,
        routeName: s.name || sid || "-",
        status: w.status,
        updatedAt: w.updatedAt || w.timestamp || null,
      };
    });

    callback([...marshals, ...wardens]);
  };

  const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
    users.clear(); snap.forEach((doc) => users.set(doc.id, doc.data())); emit();
  });
  const unsubRoutes = onSnapshot(collection(db, "routes"), (snap) => {
    routes.clear(); snap.forEach((doc) => routes.set(doc.id, doc.data())); emit();
  });
  const unsubSectors = onSnapshot(collection(db, "sectors"), (snap) => {
    sectors.clear(); snap.forEach((doc) => sectors.set(doc.id, doc.data())); emit();
  });

  const unsubMarshal = onSnapshot(
    query(collection(db, "marshal_missions"), where("status", "==", "Need Assistance")),
    (snap) => { marshalDocs = snap.docs; emit(); }
  );
  const unsubWarden = onSnapshot(
    query(collection(db, "warden_missions"), where("status", "==", "Help Needed")),
    (snap) => { wardenDocs = snap.docs; emit(); }
  );

  return () => { unsubUsers(); unsubRoutes(); unsubSectors(); unsubMarshal(); unsubWarden(); };
};
