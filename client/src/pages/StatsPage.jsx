import React, { use, useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement, } from "chart.js";
import { marshalAssignment, marshalStatus, routeStats, overallCompletion, completionByRole, wardenAssignment, wardenStatus, blockStats } from "../firebase/statsService";
import BarChart from "../components/BarChart";
import PieChart from "../components/PieChart";
import StackedBarChart from "../components/StackedBarChart";

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement);

const StatsPage = () => {

  const navigate = useNavigate();

  const [marshalAssignmentData, setMarshalAssignmentData] = useState({ assigned: 0, unassigned: 0 });
  const [marshalMissionStatus, setMarshalMissionStatus] = useState({ inProgress: 0, completed: 0, helpNeeded: 0 });
  const [routeStatsData, setRouteStatsData] = useState({ labels: [], datasets: [] });

  const [completionPercent, setCompletionPercent] = useState(0);
  const [roleCompletion, setRoleCompletion] = useState({ marshal: 0, warden: 0 });

  const [wardenAssignmentData, setWardenAssignmentData] = useState({ assigned: 0, unassigned: 0 });
  const [wardenMissionStatus, setWardenMissionStatus] = useState({ pending: 0, inProgress: 0, completed: 0, helpNeeded: 0 });
  const [blockStatsData, setBlockStatsData] = useState({ labels: [], datasets: [] });

  useEffect(() => {
    const unsub = wardenAssignment(setWardenAssignmentData);
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = wardenStatus(setWardenMissionStatus);
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = blockStats(setBlockStatsData);
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = marshalAssignment(setMarshalAssignmentData);
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = marshalStatus(setMarshalMissionStatus);
    return () => unsub();
  }, [])

  useEffect(() => {
    const unsub = routeStats(setRouteStatsData);
    return () => unsub;
  }, []);

  useEffect(() => {
    const unsub = overallCompletion(setCompletionPercent);
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = completionByRole(setRoleCompletion);
    return () => unsub();
  }, []);

  return (
    <div>

      <div className="header">
        <button className="btn btn-primary" onClick={() => navigate("/admin")}>Back to Admin Dashboard</button>
      </div>
      <h2>Campus Evacuation Simulation Statistics</h2>

      <h2>Marshal Statistics</h2>
      <div style={{ display: "flex", justifyContent: "space-around", padding: "20px" }}>
        <div style={{ width: "45%" }}>
          <BarChart
            title="Marshal Assignment"
            labels={["Assigned", "Unassigned"]}
            values={[marshalAssignmentData.assigned, marshalAssignmentData.unassigned]}
            colors={["#4CAF50", "#FF9800"]}
          />
        </div>
        <div style={{ width: "45%", height: "300px" }}>
          <PieChart
            title="Marshals' Mission Status Monitor"
            labels={["In Progress", "Ready", "Help Needed"]}
            values={[marshalMissionStatus.inProgress, marshalMissionStatus.completed, marshalMissionStatus.helpNeeded]}
            colors={["#FF9800", "#4CAF50", "#FF0000"]}
          />
        </div>
        <div>
          <StackedBarChart
            title="Route-Marshal Statistics"
            labels={routeStatsData.labels}
            datasets={routeStatsData.datasets}

          />
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-around", gap: "20px", marginBottom: "20px" }}>
        <div style={{ padding: "10px", borderRadius: "8px" }}>
          <h4>Overall Completion</h4>
          <p>{completionPercent}%</p>
        </div>
        <div style={{ padding: "10px", borderRadius: "8px" }}>
          <h4>Marshal Completion</h4>
          <p>{roleCompletion.marshal}%</p>
        </div>
        <div style={{ padding: "10px", borderRadius: "8px" }}>
          <h4>Warden Completion</h4>
          <p>{roleCompletion.warden}%</p>
        </div>
      </div>

      <h2>Warden Statistics</h2>
      <div style={{ display: "flex", justifyContent: "space-around", padding: "20px" }}>
        <div style={{ width: "45%" }}>
          <BarChart
            title="Warden Assignment"
            labels={["Assigned", "Unassigned"]}
            values={[wardenAssignmentData.assigned, wardenAssignmentData.unassigned]}
            colors={["#4CAF50", "#FF9800"]}
          />
        </div>
        <div style={{ width: "45%", height: "300px" }}>
          <PieChart
            title="Warden Mission Status"
            labels={["Pending", "In Progress", "Completed", "Help Needed"]}
            values={[wardenMissionStatus.pending, wardenMissionStatus.inProgress, wardenMissionStatus.completed, wardenMissionStatus.helpNeeded]}
            colors={["#808080", "#FF9800", "#4CAF50", "#FF0000"]}
          />
        </div>
        <div style={{ width: "45%" }}>
          <StackedBarChart
            title="Block-Warden Statistics"
            labels={blockStatsData.labels}
            datasets={blockStatsData.datasets}
          />
        </div>
      </div>
    </div>
  )
}

export default StatsPage;