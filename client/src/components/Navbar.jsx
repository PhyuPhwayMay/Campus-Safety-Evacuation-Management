import React, { useEffect, useState } from "react";
import { useNavigate, Link , useLocation} from "react-router-dom";
import "../css/Navbar.css";
import { deleteToken } from "firebase/messaging";
import { messaging } from "../firebase/config";

const Navbar = () => {

  const location = useLocation();
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  //Check login status
  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, [location]);

  //Handle Log out
  const handleLogOut =async () => {
    localStorage.clear();
    await deleteToken(messaging);
    setIsLoggedIn(false);
    navigate("/");
  }

  //Handle Log in 
  const handleLogIn = () => {
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <h1 className="logo">Campus Safety Evacuation Simulation System</h1>
      <div className="nav-links">
        <Link to="/">Home</Link>
        {isLoggedIn ? (
          <button onClick={handleLogOut}>Logout</button>
        ) : (
          <button onClick={handleLogIn}>Login</button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
