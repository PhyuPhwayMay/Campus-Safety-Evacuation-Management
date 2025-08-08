import React, { useEffect, useState } from "react";
import { getDocs, setDoc, deleteDoc, updateDoc, doc, collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/routeService";
import { useNavigate } from "react-router-dom";
import ManageWardenTable from "../components/ManageWardenTable";

const ManageWarden = () => {
  const [sectors, setSectors] = useState([]);
  const [wardens, setWardens] = useState([]);
  const [missions, setMissions] = useState([]);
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

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "warden_missions"), (snapshot) => {
      const missionData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMissions(missionData);
    });

    return () => unsub();
  }, []);

  const handleAssign = async (userId, sectorId) => {
    try {
      const userRef = doc(db, 'users', userId);
      const sectorRef = doc(db, 'sectors', sectorId);

      const user = wardens.find(u => u.id === userId);
      if (user?.assignedRoute) {
        alert("This warden is already assigned.");
        return;
      }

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
          completedAt: null,
          helpRequestedAt: null,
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

  const handleUnassign = async (sectorId, userId) => {
    try {
      const userRef = doc(db, 'users', userId);
      const sectorRef = doc(db, 'sectors', sectorId);

      await updateDoc(userRef, { assignedRoute: null });

      const sector = sectors.find(s => s.id === sectorId);
      const updated = (sector?.assignedWarden || []).filter(id => id !== userId);
      await updateDoc(sectorRef, { assignedWarden: updated });

      await deleteDoc(doc(db, "warden_missions", `${sectorId}_${userId}`));

      alert("Unassigned successfully.");

      setSectors(prev => prev.map(s => s.id === sectorId ? { ...s, assignedWarden: updated } : s));
      setWardens(prev => prev.map(w => w.id === userId ? { ...w, assignedRoute: null } : w));
    } catch (error) {
      console.error("Unassignment failed:", error);
      alert("Unassignment failed.");
    }
  };

  return (
    <div className="page">
      <div className="header">
        <button className="btn btn-primary" onClick={() => navigate("/wardenleader")}>
          Back to Warden Leader Dashboard
        </button>
      </div>
      <div className="content">
        <h2>Manage Wardens</h2>
        <ManageWardenTable
          sectors={sectors}
          wardens={wardens}
          missions={[...missions]}
          onAssign={handleAssign}
          onUnassign={handleUnassign}
        />
      </div>
    </div>
  );
};

export default ManageWarden;
