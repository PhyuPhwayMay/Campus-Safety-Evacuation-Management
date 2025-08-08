import React, { use, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement, } from "chart.js";
import { marshalAssignment, marshalStatus, routeStats, overallCompletion, completionByRole, wardenAssignment, wardenStatus, blockStats, helpNeededDetails } from "../firebase/statsService";
import BarChart from "../components/BarChart";
import PieChart from "../components/PieChart";
import StackedBarChart from "../components/StackedBarChart";
import Gauge from "../components/GaugeChart";
import '../css/Stats.css'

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

  const [helpList, setHelpList] = useState([]);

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
  
  useEffect(() => {
    const unsub = helpNeededDetails(setHelpList);
    return () => unsub();
  }, []);
  const totalHelpNeeded = helpList.length

  return (
    <div className="page">
      <div className="header">
        <button className="btn btn-primary" onClick={() => navigate("/admin")}>Back to Admin Dashboard</button>
      </div>
      <h2>Campus Evacuation Simulation Statistics</h2>

      {/* Alert Banner*/}
      {totalHelpNeeded > 0 && (
        <div className="alert-banner flash">
          <strong>{totalHelpNeeded} mission(s) need help:</strong>
          <ul>
            {helpList.map(h => (
              <li key={h.role + "-" + h.id}>
                {h.role.toUpperCase()} — {h.userName} — {h.routeName}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="container">

        <div className="stats-grid">
          <section class='stats-col'>
            <div className="subsection-header">
              <h2 className="subsection-title">Marshal Operations</h2>
              <p className="subsection-subtitle">Route management and assignment tracking</p>
            </div>
            <div className="charts-grid">
              <div className="chart-card">
                <BarChart
                  title="Marshal Assignment"
                  labels={["Assigned", "Unassigned"]}
                  values={[marshalAssignmentData.assigned, marshalAssignmentData.unassigned]}
                  colors={["#4CAF50", "#FF9800"]}
                />
              </div>
              <div className="chart-card">
                <PieChart
                  title="Marshals' Mission Status Monitor"
                  labels={["In Progress", "Ready", "Help Needed"]}
                  values={[marshalMissionStatus.inProgress, marshalMissionStatus.completed, marshalMissionStatus.helpNeeded]}
                  colors={["#FF9800", "#4CAF50", "#FF0000"]}
                />
              </div>
              <div className="chart-card">
                <StackedBarChart
                  title="Route-Marshal Statistics"
                  labels={routeStatsData.labels}
                  datasets={routeStatsData.datasets}

                />
              </div>
            </div>
          </section>


        <section className="stats-col">
          <div className="section-header">
            <h2 className="section-title">Mission Performance Overview</h2>
            <p className="section-subtitle">Real-time completion metrics across all roles</p>
          </div>
          <div className="cards-grid-3">
            <div className="card"><Gauge value={completionPercent} label="Overall Completion" height={180} /></div>
            <div className="card"><Gauge value={roleCompletion.marshal} label="Marshal Completion" height={180} /></div>
            <div className="card"><Gauge value={roleCompletion.warden} label="Warden Completion" height={180} /></div>
          </div>
        </section>

        

          <section className="stats-col">
            <div className="subsection-header" style={{ borderBottomColor: "#a8e6cf" }}>
              <h2 className="subsection-title">Warden Operations</h2>
              <p className="subsection-subtitle">Block management and evacuation coordination</p>
            </div>
            <div className="charts-grid">
              <div className="chart-card">
                <BarChart
                  title="Warden Assignment"
                  labels={["Assigned", "Unassigned"]}
                  values={[wardenAssignmentData.assigned, wardenAssignmentData.unassigned]}
                  colors={["#4CAF50", "#FF9800"]}
                />
              </div>
              <div className="chart-card">
                <PieChart
                  title="Warden Mission Status"
                  labels={["Pending", "In Progress", "Completed", "Help Needed"]}
                  values={[wardenMissionStatus.pending, wardenMissionStatus.inProgress, wardenMissionStatus.completed, wardenMissionStatus.helpNeeded]}
                  colors={["#808080", "#FF9800", "#4CAF50", "#FF0000"]}
                />
              </div>
              <div className="chart-card">
                <StackedBarChart
                  title="Block-Warden Statistics"
                  labels={blockStatsData.labels}
                  datasets={blockStatsData.datasets}
                />
              </div>
            </div>
          </section>
        </div>

      </div>

    </div>
  )
}

export default StatsPage;