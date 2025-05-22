import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/routeService';
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase/config";
import { subscribeTopic, unsubscribeTopic } from "../utils/subscribeTopic";
import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate(); 

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const token = await user.getIdToken();
      console.log(token);
      localStorage.setItem("token", token);


      //retrieving role of the user from database
      const q = query(collection(db, 'users'), where("email", "==", user.email));

      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        const role = userData.role;

        localStorage.setItem("role", role);
        console.log("User role: ", role);

        if (role === "admin") {
          await unsubscribeTopic("simulation");
          await subscribeTopic("admin", true);
        } else {
          await subscribeTopic("simulation");
        }

        alert("Login successful!");

        if (role === "admin") {


  navigate("/admin");
} else if (role === "marshal leader") {
  navigate("/marshalleader");
} else if (role === "warden leader") {
  navigate("/wardenleader");
} else if (role === "marshal") {
  navigate("/marshal");
} else if (role === "warden") {
  navigate("/warden");
} else {
  navigate("/");
}

      }
    } catch (err) {
      alert("Login failed: " + err.message);
    }
  };

  return (
    <form onSubmit={handleLogin} style={{ padding: "2rem" }}>
      <h2>Login</h2>
      <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} required />
      <button type="submit">Login</button>
    </form>
  );
};

export default Login;
