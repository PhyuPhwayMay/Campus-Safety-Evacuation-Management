import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import RegisterUser from './pages/RegisterUser';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute'; // if you use this

function App() {
  const noNavBar = ['/login', '/register'];
  return (
    <div>
      {/*Excluding NavBar for authentication routes*/}
      {
        !noNavBar.includes(location.pathname) && <NavBar />
      }
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/register"
            element={
              <ProtectedRoute>
                <RegisterUser />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </div>

  );
}

export default App;
