import {
    getFirestore,
    collection,
    getDocs,
    doc,
    getDoc,
    onSnapshot,
    where,
    query,
} from "firebase/firestore";
import { app } from "./config";

const db = getFirestore(app);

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

export const wardenStatus = (callback) => {
  const q = query(collection(db, "warden_missions"));

  const unsub = onSnapshot(q, (snapshot) => {
    let pending = 0;
    let completed = 0;
    let inProgress = 0;

    snapshot.forEach((doc) => {
      const mission = doc.data();
      if (mission.status === "Pending") {
        pending++;
      } else if (mission.status === "Completed") {
        completed++;
      } else {
        inProgress++;
      }
    });

    callback({ pending, inProgress, completed });
  });

  return unsub;
};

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
