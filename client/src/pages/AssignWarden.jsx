import { getDocs, updateDoc, doc, collection, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { db } from "../firebase/routeService";
import WardenAssignTable from "../components/WardenAssignTable";
import { useNavigate } from "react-router-dom";

const AssignWarden = () => {
  const [sectors, setSectors] = useState([]);
  const [wardens, setWardens] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const sectorSnap = await getDocs(collection(db, 'sectors'));
      const userSnap = await getDocs(collection(db, 'users'));

      const sectorsData = sectorSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const usersData = userSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      setSectors(sectorsData);
      setWardens(usersData.filter(user => user.role === "warden"));
    };
    fetchData();
  }, []);

  const handleAssign = async (sectorId, userId) => {
    try {
      const userRef = doc(db, 'users', userId);
      const sectorRef = doc(db, 'sectors', sectorId);

      const sector = sectors.find(s => s.id === sectorId);
      const assigned = Array.isArray(sector.assignedWarden) ? sector.assignedWarden : [];

      if (!assigned.includes(userId)) {
        const updated = [...assigned, userId];

        await updateDoc(userRef, { assignedRoute: sectorId });
        await updateDoc(sectorRef, { assignedWarden: updated });

        await setDoc(doc(db, "warden_missions", `${sectorId}_${userId}`), {
          userId,
          routeId: sectorId,
          status: "Pending",
          startedAt: null,
          completedAt: null
        });

        alert("Warden assigned successfully.");
        setSectors(prev => prev.map(s => s.id === sectorId ? { ...s, assignedWarden: updated } : s));
        setWardens(prev => prev.map(w => w.id === userId ? { ...w, assignedRoute: sectorId } : w));
      }
    } catch (error) {
      console.error("Assignment failed:", error);
      alert("Assignment failed.");
    }
  };

  const handleUnassign = (sectorId, userId) => {
  setSectors(prev =>
    prev.map(sector =>
      sector.id === sectorId
        ? { ...sector, assignedWarden: sector.assignedWarden.filter(id => id !== userId) }
        : sector
    )
  );
};

  return (
    <div className="page">
      <div className="header">
        <button onClick={() => navigate("/wardenleader")}>
          Back to Warden Leader Dashboard
        </button>
      </div>
      <div className="content">
        <h2>Assign Wardens to Sectors</h2>
        <WardenAssignTable
          sectors={sectors}
          users={wardens}
          onAssign={handleAssign}
          onUnassign={handleUnassign}
        />
      </div>
    </div>
  );
};

export default AssignWarden;
