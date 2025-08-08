import React, { useEffect } from "react";
import { Router, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import RegisterUser from "./pages/RegisterUser";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import MarshalLeaderDashboard from "./pages/MarshalLeaderDashboard";
import './index.css';
import AssignMarshal from "./pages/AssignMarshal";
import ManageMarshal from "./pages/ManageMarshal";
import MarshalDashboard from "./pages/MarshalDashboard";
import { onMessage } from "firebase/messaging";
import { auth, messaging } from "./firebase/config";
import WardenLeaderDashboard from './pages/WardenLeaderDashboard';
import AssignWarden from './pages/AssignWarden';
import ManageWarden from './pages/ManageWarden';
import WardenDashboard from "./pages/WardenDashboard";

//import MissionMonitor from './pages/MissionMonitor';
import StatsPage from "./pages/StatsPage";

import SectorManagement from "./pages/SectorManagement";
import ManageUser from "./pages/ManageUser";




function App() {

  const location = useLocation();
  const noNavBar = ["/login", "/register"];

  return (

    <div>
      {/* Exclude NavBar for authentication routes */}
      {!noNavBar.includes(location.pathname) && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/register"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <RegisterUser />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']} key={location.pathname}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stats"
          element={
            <ProtectedRoute allowedRoles={['admin']} key={location.pathname}>
              <StatsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manage-user"
          element={
            <ProtectedRoute allowedRoles={['admin']} key={location.pathname}>
              <ManageUser />
            </ProtectedRoute>
          }
        />
        <Route
          path="/marshalleader"
          element={
            <ProtectedRoute allowedRoles={['marshal leader']} key={location.pathname}>
              <MarshalLeaderDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assign-marshal"
          element={
            <ProtectedRoute allowedRoles={['marshal leader']}>
              <AssignMarshal />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-marshal"
          element={
            <ProtectedRoute allowedRoles={['marshal leader']}>
              <ManageMarshal />
            </ProtectedRoute>
          }
        />

        <Route
          path="/marshal"
          element={
            <ProtectedRoute allowedRoles={['marshal']}>
              <MarshalDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wardenleader"
          element={
            <ProtectedRoute allowedRoles={['warden leader']}>
              <WardenLeaderDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/assign-warden"
          element={
            <ProtectedRoute allowedRoles={['warden leader']}>
              <AssignWarden />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-warden"
          element={
            <ProtectedRoute allowedRoles={['warden leader']}>
              <ManageWarden />
            </ProtectedRoute>
          }
        />
        <Route
          path="/warden"
          element={
            <ProtectedRoute allowedRoles={['warden']}>
              <WardenDashboard />
            </ProtectedRoute>
          }
        />
        {/* <Route 
  path="/mission-monitor" 
  element={
    <ProtectedRoute allowedRoles={['admin', 'warden leader', 'marshal leader']}>
      <MissionMonitor />
    </ProtectedRoute>
  }
/> */}

        <Route
          path="/manage-sector"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <SectorManagement />
            </ProtectedRoute>
          }
        />

      </Routes>
    </div>
  );
}

export default App;
