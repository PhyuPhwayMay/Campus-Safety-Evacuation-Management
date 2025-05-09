import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import RegisterUser from "./pages/RegisterUser";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute"; 
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  const noNavBar = ["/login", "/register"];

  return (
    <Router>
      <div>
        {/* Exclude NavBar for authentication routes */}
        {!noNavBar.includes(window.location.pathname) && <Navbar />}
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
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
